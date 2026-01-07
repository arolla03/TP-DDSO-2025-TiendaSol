FROM node:22-alpine AS builder

WORKDIR /app


COPY package*.json ./

RUN npm install


FROM node:22-slim


WORKDIR /app

COPY --from=builder /app/node_modules ./node_modules


COPY . .


EXPOSE 8000


ENV NODE_ENV=production

CMD ["node", "index.js"]