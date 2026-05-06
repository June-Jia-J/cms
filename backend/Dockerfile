FROM python:3.11-slim

WORKDIR /app

# Install system dependencies (needed for mysqlclient or other libs sometimes)
# RUN apt-get update && apt-get install -y default-libmysqlclient-dev build-essential

COPY requirements.txt .

RUN pip install --no-cache-dir -r requirements.txt -i https://pypi.tuna.tsinghua.edu.cn/simple

COPY . .

# Expose port (though docker-compose maps it)
EXPOSE 8000

# Command is overridden by docker-compose usually, but good to have default
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
