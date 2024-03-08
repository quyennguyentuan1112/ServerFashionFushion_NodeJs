# Pull code
cd fashion-fushion-nodejs/
git checkout develop
git pull origin develop

# Build and deploy
npm install
npm run build
pm2 restart 0