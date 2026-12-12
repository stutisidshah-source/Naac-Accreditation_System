FROM python:3.11-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    SLM_DISABLE_MODEL=1 \
    SLM_HOST=0.0.0.0

WORKDIR /app

COPY requirements-kg.txt /app/slm_package/requirements-kg.txt

RUN pip install --no-cache-dir --upgrade pip \
 && pip install --no-cache-dir -r /app/slm_package/requirements-kg.txt

COPY . /app/slm_package

EXPOSE 8765

CMD ["python", "slm_package/server.py"]
