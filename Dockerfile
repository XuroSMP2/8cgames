FROM node:22-alpine
WORKDIR /app
# Der Server braucht keine zusätzlichen Pakete (nur Node)
COPY package.json server.mjs ./
COPY netlify ./netlify
COPY shared ./shared
COPY js ./js
COPY *.html *.png *.jpg *.svg *.webmanifest style.css sw.js ./
ENV NODE_ENV=production PORT=8080 STORAGE_DIR=/data
EXPOSE 8080
USER node
CMD ["node","server.mjs"]
