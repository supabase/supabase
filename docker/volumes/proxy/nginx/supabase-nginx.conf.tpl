# Look up the upstream names again while nginx runs. Without "resolve", nginx
# keeps the addresses it found at startup: when a container comes back with a
# different address (after "sh run.sh restart", for example), requests get 502
# until nginx is restarted. nginx also doesn't start while a name can't be
# resolved.
# PROXY_RESOLVER is the container's DNS server, set in docker-compose.nginx.yml.
resolver ${PROXY_RESOLVER} valid=10s;

upstream api_gw_upstream {
    zone api_gw_upstream 64k;
    server api-gw:8000 resolve;
}

upstream studio_upstream {
    zone studio_upstream 64k;
    server studio:3000 resolve;
}

server {
    listen 443 ssl;
    listen [::]:443 ssl;
    http2 on;

    server_name ${PROXY_DOMAIN};
    server_tokens off;

    client_max_body_size 0;
    proxy_request_buffering off;

    proxy_http_version 1.1;

    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $remote_addr;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_set_header X-Forwarded-Host $http_host;
    proxy_set_header X-Forwarded-Port $server_port;

    ssl_certificate /etc/letsencrypt/live/${PROXY_DOMAIN}/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/${PROXY_DOMAIN}/privkey.pem;
    ssl_trusted_certificate /etc/letsencrypt/live/${PROXY_DOMAIN}/chain.pem;

    ssl_dhparam /etc/letsencrypt/dhparams/dhparam.pem;

    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 10m;

    # Prevent 502 errors from large Supabase auth cookies
    large_client_header_buffers 4 16k;
    proxy_buffer_size 128k;
    proxy_buffers 4 256k;
    proxy_busy_buffers_size 256k;

    location / {
        auth_basic "supabase";
        auth_basic_user_file /etc/nginx/user_conf.d/dashboard-passwd;

        proxy_pass http://studio_upstream;
    }

    location /auth {
        proxy_pass http://api_gw_upstream;
    }

    location /rest {
        proxy_pass http://api_gw_upstream;
    }

    location /graphql {
        proxy_pass http://api_gw_upstream;
    }

    location /realtime/v1/ {
        proxy_pass http://api_gw_upstream;

        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $remote_addr;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Forwarded-Host $http_host;
        proxy_set_header X-Forwarded-Port $server_port;

        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";

        proxy_read_timeout 3600s;
    }

    location /storage/v1/ {
        proxy_pass http://api_gw_upstream;

        proxy_buffering off;
        proxy_request_buffering off;

        chunked_transfer_encoding off;

        client_max_body_size 0;
    }

    location /functions {
        proxy_pass http://api_gw_upstream;

        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $remote_addr;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Forwarded-Host $http_host;
        proxy_set_header X-Forwarded-Port $server_port;

        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";

        # Send streamed responses (e.g., SSE) to the client as they arrive.
        proxy_buffering off;

        # Outlast the runtime's 150s request idle timeout, matching the API gateway.
        proxy_read_timeout 160s;
    }

    location /mcp {
        proxy_pass http://api_gw_upstream;
    }

    location /sso {
        proxy_pass http://api_gw_upstream;
    }

    location = /.well-known/oauth-authorization-server/auth/v1 {
        proxy_pass http://api_gw_upstream;
    }
}
