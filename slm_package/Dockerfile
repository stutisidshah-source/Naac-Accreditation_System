FROM python:3.11-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    HF_HOME=/app/.cache/huggingface \
    SLM_HOST=0.0.0.0

WORKDIR /app

COPY slm_package/requirements.txt /app/slm_package/requirements.txt

RUN pip install --no-cache-dir --upgrade pip \
 && pip install --no-cache-dir torch==2.5.1 --index-url https://download.pytorch.org/whl/cpu \
 && grep -v '^torch==' /app/slm_package/requirements.txt > /tmp/requirements-nocuda.txt \
 && pip install --no-cache-dir -r /tmp/requirements-nocuda.txt \
 && rm -f /tmp/requirements-nocuda.txt

# Pre-cache base model weights so container startup is fast on Railway
RUN python -c "from transformers import AutoTokenizer, AutoModelForCausalLM; AutoTokenizer.from_pretrained('Qwen/Qwen2.5-0.5B-Instruct'); AutoModelForCausalLM.from_pretrained('Qwen/Qwen2.5-0.5B-Instruct')"

COPY slm_package /app/slm_package

EXPOSE 8765

CMD ["python", "slm_package/server.py"]
