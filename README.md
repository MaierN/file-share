
# P2P file sharing

Available here: https://share.maiern.ch/

### How to

dev

```bash
npm run dev
```

deploy

```bash
docker build -t file-share .
docker run --detach --restart unless-stopped --publish 127.0.0.1:21001:21001/tcp --name file-share file-share
```
