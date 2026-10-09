"""Shared model loading / generation for steps 3-5 (Qwen2.5-0.5B-Instruct + LoRA)."""
import os

import torch
from peft import PeftModel
from transformers import AutoModelForCausalLM, AutoTokenizer

from kg import build_prompt

BASE_MODEL = "Qwen/Qwen2.5-0.5B-Instruct"
ADAPTER_DIR = "output/model"


def pick_dtype():
    if not torch.cuda.is_available():
        return torch.float32
    return torch.bfloat16 if torch.cuda.is_bf16_supported() else torch.float16


def load_model(adapter_dir=ADAPTER_DIR):
    tok = AutoTokenizer.from_pretrained(BASE_MODEL, padding_side="left")
    model = AutoModelForCausalLM.from_pretrained(
        BASE_MODEL, dtype=pick_dtype(), device_map="auto" if torch.cuda.is_available() else "cpu")
    if os.path.exists(adapter_dir):
        model = PeftModel.from_pretrained(model, adapter_dir)
    else:
        print(f"WARNING: {adapter_dir} not found - running the un-tuned base model.")
    model.eval()
    return model, tok


@torch.no_grad()
def generate(model, tok, prompts, max_new_tokens=450, batch_size=8, streamer=None):
    """Greedy decoding; returns the assistant text for each prompt."""
    outs = [None] * len(prompts)
    order = sorted(range(len(prompts)), key=lambda i: len(prompts[i]))
    for s in range(0, len(order), batch_size):
        idx = order[s:s + batch_size]
        enc = tok([prompts[i] for i in idx], return_tensors="pt", padding=True).to(model.device)
        gen = model.generate(**enc, max_new_tokens=max_new_tokens, do_sample=False,
                             pad_token_id=tok.pad_token_id or tok.eos_token_id, streamer=streamer)
        for row, i in zip(gen, idx):
            outs[i] = tok.decode(row[enc.input_ids.shape[1]:], skip_special_tokens=True).strip()
    return outs


def ask(kg, model, tok, question, streamer=None):
    """Retrieve from the knowledge graph, then let the SLM answer from that context."""
    r = kg.retrieve(question)
    answer = generate(model, tok, [build_prompt(question, r["context"])], streamer=streamer)[0]
    return answer, r
