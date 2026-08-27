FROM nginxinc/nginx-unprivileged:1.27-alpine

# Passer temporairement en root pour préparer les fichiers
USER root

# Supprime la page par défaut et installe le portfolio statique.
RUN rm -rf /usr/share/nginx/html/*
COPY site/ /usr/share/nginx/html/
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Redonner la propriété des fichiers à l'utilisateur non-root (nginx)
RUN chown -R nginx:nginx /usr/share/nginx/html

# Revenir à l'utilisateur non-root pour l'exécution (sécurité)
USER nginx

EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1:8080/ || exit 1
