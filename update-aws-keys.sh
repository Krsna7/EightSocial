#!/bin/bash

# Script to update AWS credentials in .env when they expire
# Run this script whenever your keys expire (every 3 hours)

echo "Enter your new AWS Access Key ID:"
read AWS_ACCESS_KEY_ID

echo "Enter your new AWS Secret Access Key:"
read -s AWS_SECRET_ACCESS_KEY

echo "Enter AWS Region (default: us-east-1):"
read AWS_REGION
AWS_REGION=${AWS_REGION:-us-east-1}

# Update .env file
ENV_FILE="/Users/krishnan/eight-social/.env"

sed -i '' "s/AWS_ACCESS_KEY_ID=.*/AWS_ACCESS_KEY_ID=$AWS_ACCESS_KEY_ID/" "$ENV_FILE"
sed -i '' "s/AWS_SECRET_ACCESS_KEY=.*/AWS_SECRET_ACCESS_KEY=$AWS_SECRET_ACCESS_KEY/" "$ENV_FILE"
sed -i '' "s/AWS_REGION=.*/AWS_REGION=$AWS_REGION/" "$ENV_FILE"

echo "AWS credentials updated in .env. Restart your dev server if needed."