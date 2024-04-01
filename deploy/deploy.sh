ssh root@14.225.205.144 
cd ~/fashion-fushion-nodejs
git pull
npm install 
npm run prisma:migrate
npm run build
pm2 restart 0




cd fashion-fushion-nodejs
git pull
npm install 
npm run build
pm2 restart 0

