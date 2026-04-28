#!/bin/bash

# Docker Hub configuration
DOCKER_USERNAME="gadola"
REPO_NAME="vehicle-maintenance-fe"
IMAGE_NAME="${DOCKER_USERNAME}/${REPO_NAME}"

# Get version from package.json or use 'latest'
VERSION=${1:-$(node -p "require('./package.json').version" 2>/dev/null || echo "latest")}

echo "🚀 Building Docker image: ${IMAGE_NAME}:${VERSION}"
echo "================================================"

# Enable BuildKit for faster builds
export DOCKER_BUILDKIT=1

# Build the image with multiple tags
docker build \
    --platform linux/amd64 \
    --cache-from "${IMAGE_NAME}:latest" \
    -t "${IMAGE_NAME}:${VERSION}" \
    -t "${IMAGE_NAME}:latest" \
    .

if [ $? -ne 0 ]; then
    echo "❌ Build failed!"
    exit 1
fi

echo ""
echo "✅ Build successful!"
echo ""

# Check if we should push
if [ "$2" == "--push" ] || [ "$1" == "--push" ]; then
    echo "📤 Pushing to Docker Hub..."
    echo "================================================"
    
    # Proceeding with push. 
    # Note: If authentication fails, docker push will error out automatically.
    
    # Push both tags
    docker push "${IMAGE_NAME}:${VERSION}"
    docker push "${IMAGE_NAME}:latest"
    
    if [ $? -eq 0 ]; then
        echo ""
        echo "✅ Successfully pushed to Docker Hub!"
        echo "   📦 ${IMAGE_NAME}:${VERSION}"
        echo "   📦 ${IMAGE_NAME}:latest"
    else
        echo "❌ Push failed!"
        exit 1
    fi
else
    echo "💡 To push to Docker Hub, run:"
    echo "   ./scripts/docker-build-push.sh --push"
    echo "   ./scripts/docker-build-push.sh 1.0.0 --push"
fi

echo ""
echo "📊 Image size:"
docker images "${IMAGE_NAME}" --format "table {{.Repository}}:{{.Tag}}\t{{.Size}}"
