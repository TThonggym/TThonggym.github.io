FROM node:24-alpine
WORKDIR /app
COPY package.json server.js ./
COPY src ./src
COPY public ./public
RUN mkdir -p /data
ENV PORT=3456
ENV DB_PATH=/data/gym.db
EXPOSE 3456
VOLUME ["/data"]
CMD ["node", "--no-warnings", "server.js"]
