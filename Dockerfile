# This Dockerfile packages a PRE-BUILT artifact.
# The CI job creates an archive containing:
#   site/      -> contents of dist/ (production build output)
#   Dockerfile -> this file
# The CD job extracts the archive and runs `docker build .` on it.
# No npm install / npm run build happens here, and no node_modules is shipped.
FROM nginx:1.27-alpine

COPY site/ /usr/share/nginx/html/

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
