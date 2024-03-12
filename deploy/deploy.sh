#!/bin/bash

DEPLOY_SERVER=14.225.205.144

echo "Deploying to ${DEPLOY_SERVER}"
ssh root@${DEPLOY_SERVER} 'bash' < ./deploy/develop.sh