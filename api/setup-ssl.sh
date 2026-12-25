#!/bin/bash

# SSL Certificate Setup Script for data01.al64.abrdns.com
# Run this BEFORE starting production deployment

set -e

DOMAIN="data01.al64.abrdns.com"
SSL_DIR="./ssl"
EMAIL="admin@example.com"  # Change this to your email

echo "╔════════════════════════════════════════════════════════╗"
echo "║   SSL Certificate Setup for $DOMAIN"
echo "╚════════════════════════════════════════════════════════╝"
echo ""

# Create SSL directory
mkdir -p "$SSL_DIR"
echo "✓ Created SSL directory: $SSL_DIR"

# Check if certificates already exist
if [ -f "$SSL_DIR/$DOMAIN.crt" ] && [ -f "$SSL_DIR/$DOMAIN.key" ]; then
    echo "⚠ Certificates already exist for $DOMAIN"
    read -p "Do you want to regenerate? (y/n) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        echo "Keeping existing certificates."
        exit 0
    fi
fi

echo ""
echo "Choose certificate type:"
echo "1) Let's Encrypt (Recommended - Free, Automatic Renewal)"
echo "2) Self-Signed (Development/Testing Only)"
echo ""
read -p "Enter choice (1 or 2): " choice

case $choice in
    1)
        echo ""
        echo "Setting up Let's Encrypt certificate..."
        
        if ! command -v certbot &> /dev/null; then
            echo "Installing certbot..."
            if command -v apt-get &> /dev/null; then
                sudo apt-get update
                sudo apt-get install -y certbot python3-certbot-nginx
            elif command -v yum &> /dev/null; then
                sudo yum install -y certbot python3-certbot-nginx
            else
                echo "❌ Please install certbot manually"
                exit 1
            fi
        fi
        
        echo ""
        echo "⚠ Ensure your domain is pointing to this server and port 80 is accessible"
        read -p "Press Enter to continue..."
        
        # Request certificate from Let's Encrypt
        sudo certbot certonly --standalone \
            -d "$DOMAIN" \
            -m "$EMAIL" \
            --agree-tos \
            --non-interactive \
            --preferred-challenges http
        
        # Copy certificates
        CERT_PATH="/etc/letsencrypt/live/$DOMAIN"
        
        sudo cp "$CERT_PATH/fullchain.pem" "$SSL_DIR/$DOMAIN.crt"
        sudo cp "$CERT_PATH/privkey.pem" "$SSL_DIR/$DOMAIN.key"
        sudo cp "$CERT_PATH/chain.pem" "$SSL_DIR/$DOMAIN.chain.crt"
        
        sudo chown $USER:$USER "$SSL_DIR/$DOMAIN.crt"
        sudo chown $USER:$USER "$SSL_DIR/$DOMAIN.key"
        sudo chown $USER:$USER "$SSL_DIR/$DOMAIN.chain.crt"
        
        echo "✓ Let's Encrypt certificate installed successfully"
        echo "✓ Auto-renewal configured in docker-compose.production.yml (certbot service)"
        
        ;;
    2)
        echo ""
        echo "Generating self-signed certificate..."
        
        # Generate private key
        openssl genrsa -out "$SSL_DIR/$DOMAIN.key" 2048
        
        # Generate certificate
        openssl req -new -x509 -key "$SSL_DIR/$DOMAIN.key" \
            -out "$SSL_DIR/$DOMAIN.crt" \
            -days 365 \
            -subj "/CN=$DOMAIN/O=Development/C=US"
        
        # Create chain file (same as cert for self-signed)
        cp "$SSL_DIR/$DOMAIN.crt" "$SSL_DIR/$DOMAIN.chain.crt"
        
        echo "⚠ Self-signed certificate generated"
        echo "⚠ Browsers will show certificate warnings"
        echo "⚠ For production, use Let's Encrypt instead"
        
        ;;
    *)
        echo "Invalid choice"
        exit 1
        ;;
esac

echo ""
echo "Certificate files created:"
echo "  • $SSL_DIR/$DOMAIN.crt     (Certificate)"
echo "  • $SSL_DIR/$DOMAIN.key     (Private Key)"
echo "  • $SSL_DIR/$DOMAIN.chain.crt (Certificate Chain)"
echo ""
echo "✅ SSL Setup Complete!"
echo ""
echo "Next steps:"
echo "1. Update .env.production with your settings"
echo "2. Run: docker-compose -f docker-compose.production.yml up -d"
echo "3. Test: curl -k https://$DOMAIN/v1/health"
echo ""
