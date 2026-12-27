# Backup container (ADR 0013): pg_dump matching the server version (17) plus an S3 client.
# Alpine with only the Postgres client, not the pgvector server image (~950 MB -> ~150 MB).
# bash and coreutils: backup.sh and loop.sh use bash and GNU `date -d "tomorrow 02:30"`.
FROM alpine:3.24
RUN apk add --no-cache bash coreutils curl ca-certificates aws-cli postgresql17-client
COPY docker/backup/backup.sh docker/backup/loop.sh /usr/local/bin/
RUN chmod +x /usr/local/bin/backup.sh /usr/local/bin/loop.sh
ENTRYPOINT ["/usr/local/bin/loop.sh"]
