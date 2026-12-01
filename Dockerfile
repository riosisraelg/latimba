# LaTimba — landing estática servida con nginx (imagen ligera, sin build step)
FROM nginx:alpine

COPY index.html styles.css script.js /usr/share/nginx/html/
COPY assets/ /usr/share/nginx/html/assets/
# Prototipo de marca (rama dev): se sirve en /prototype/ y reutiliza styles.css, script.js y assets/
COPY prototype/ /usr/share/nginx/html/prototype/

EXPOSE 80
