## Key neo4j

- production
- user name: neo4j
- password: v27rXgIYfdY5b7FeV4vFfBPw7MKacJE9-4AvaI3kr_Y

- develop
- username: neo4js
- password: aHzn46Yq4zQFmlZ95IqBiI3Km2vWad1pJwfT3Rzwe2A

ssh root@14.225.205.144

p2KIczOdA4CP

ssh root@14.225.205.144
cd fashion-fushion-nodejs
git pull
npm install
npm run prisma:migrate
npm run build
pm2 restart 0

uvicorn main:app --reload
