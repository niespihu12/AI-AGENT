# EC2 deployment

This repo now defaults to a LiveKit Cloud deployment for EC2.

## Required environment

Copy `.env.example` to `.env` and set:

- `LIVEKIT_URL`
- `LIVEKIT_API_KEY`
- `LIVEKIT_API_SECRET`
- `OPENAI_API_KEY`
- `ELEVEN_API_KEY`
- `ANAM_API_KEY`
- `AGENT_NAME` (defaults to `my-agent`)
- `MAX_AGENT_JOBS` (defaults to `2`)

Optional until you have a real domain:

- `APP_DOMAIN`
- `LETSENCRYPT_EMAIL`

With only the EC2 public IP, smoke test the stack over HTTP:

```bash
curl http://<ec2-ip>/api/health
curl http://127.0.0.1:8081/
```

Once `APP_DOMAIN` points to the EC2 instance, Caddy will terminate TLS automatically on ports `80` and `443`.

## Commands

Build and start:

```bash
docker compose build
docker compose up -d
```

Check runtime health:

```bash
docker compose ps
curl http://127.0.0.1:8081/
curl http://<ec2-ip>/api/health
```

## systemd

Install the unit file if you want the stack to restart on boot:

```bash
sudo cp deploy/systemd/aion-ec2.service /etc/systemd/system/aion-ec2.service
sudo systemctl daemon-reload
sudo systemctl enable --now aion-ec2.service
```

Adjust `WorkingDirectory` and `EnvironmentFile` if your checkout is not in `/home/ubuntu/AI-AGENT`.
