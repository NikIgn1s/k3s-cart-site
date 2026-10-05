FROM node:18.20.8-alpine
WORKDIR /app
COPY package.json .
RUN npm install --loglevel verbose
COPY app.js .
CMD ["node", "app.js"]