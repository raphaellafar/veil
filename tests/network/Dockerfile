FROM debian:bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends firefox-esr python3-selenium tcpdump iproute2 ca-certificates curl fonts-dejavu-core && rm -rf /var/lib/apt/lists/*
RUN curl -fsSL https://github.com/mozilla/geckodriver/releases/download/v0.36.0/geckodriver-v0.36.0-linux64.tar.gz -o /tmp/gecko.tgz && echo "0bde38707eb0a686a20c6bd50f4adcc7d60d4f73c60eb83ee9e0db8f65823e04  /tmp/gecko.tgz" | sha256sum -c - && tar -xzf /tmp/gecko.tgz -C /usr/local/bin
RUN useradd -m tester
WORKDIR /work
RUN apt-get update && DEBIAN_FRONTEND=noninteractive apt-get install -y --no-install-recommends tshark iptables && rm -rf /var/lib/apt/lists/*
