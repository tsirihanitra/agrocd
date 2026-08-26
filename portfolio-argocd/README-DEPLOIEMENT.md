# Déploiement du portfolio avec Docker, Kubernetes et Argo CD

Ce dépôt contient le portfolio statique fourni, une image Nginx pour le servir et les manifests Kubernetes nécessaires à sa synchronisation par Argo CD.

## Architecture

| Élément | Rôle |
|---|---|
| `site/` | Fichiers HTML, CSS et JavaScript du portfolio |
| `Dockerfile` | Construction de l’image contenant Nginx et le site |
| `nginx.conf` | Service HTTP, fallback vers `index.html` et endpoint `/healthz` |
| `k8s/portfolio.yaml` | Namespace, Deployment, Service et PodDisruptionBudget |
| `k8s/ingress.yaml` | Exposition HTTPS via un Ingress Nginx, à activer selon le cluster |
| `argocd/application.yaml` | Ressource Argo CD Application avec synchronisation automatique |

## 1. Préparer le dépôt Git

Le fichier `argocd/application.yaml` contient deux valeurs à remplacer : l’adresse du dépôt Git et le nom du compte utilisé pour l’image GHCR. Dans `k8s/portfolio.yaml`, remplacez également `ghcr.io/REMPLACER_PAR_VOTRE_COMPTE/portfolio:latest` par le nom réel de votre image.

Il est recommandé de publier une image versionnée, par exemple `ghcr.io/votre-compte/portfolio:1.0.0`, plutôt que de déployer uniquement `latest`. Après modification, committez et poussez les fichiers :

```bash
git init
git add .
git commit -m "Ajout du déploiement Kubernetes Argo CD"
git branch -M main
git remote add origin https://github.com/VOTRE_COMPTE/portfolio-argocd.git
git push -u origin main
```

## 2. Construire et publier l’image

Depuis la racine du dépôt :

```bash
docker build -t ghcr.io/VOTRE_COMPTE/portfolio:1.0.0 .
docker push ghcr.io/VOTRE_COMPTE/portfolio:1.0.0
```

Si le dépôt GHCR est privé, créez un `imagePullSecret` dans le namespace `portfolio` et référencez-le dans le Deployment avec `imagePullSecrets`. Pour un dépôt public, aucune configuration supplémentaire n’est nécessaire.

## 3. Tester avant Argo CD

Vérifiez les manifests avec :

```bash
kubectl apply --dry-run=server -f k8s/portfolio.yaml
kubectl apply --dry-run=server -f k8s/ingress.yaml
```

Le fichier `k8s/ingress.yaml` suppose qu’un contrôleur Ingress Nginx est déjà installé. Modifiez `portfolio.example.com` et `portfolio-tls` avant de l’appliquer. Si aucun domaine ou certificat n’est encore disponible, n’ajoutez pas ce fichier au chemin synchronisé, ou retirez-le temporairement du dossier `k8s/`.

## 4. Enregistrer l’application dans Argo CD

Argo CD doit être installé dans le cluster et accessible via son namespace `argocd`. Une fois le dépôt configuré, créez l’application :

```bash
kubectl apply -f argocd/application.yaml
```

Vous pouvez ensuite observer la synchronisation :

```bash
argocd app get portfolio
argocd app sync portfolio
kubectl -n portfolio get pods,svc,ingress
```

La politique `automated` active la synchronisation automatique, la correction de dérive (`selfHeal`) et la suppression des ressources retirées du dépôt (`prune`).

## 5. Personnaliser le domaine

Dans `k8s/ingress.yaml`, remplacez `portfolio.example.com` par votre domaine. Le secret TLS doit exister dans le namespace `portfolio`, ou être créé automatiquement par cert-manager si votre cluster est configuré pour cela. Pour un accès local sans Ingress :

```bash
kubectl -n portfolio port-forward svc/portfolio 8080:80
```

Le site sera ensuite accessible à l’adresse `http://localhost:8080`.

## Structure finale

```text
.
├── Dockerfile
├── nginx.conf
├── site/
├── k8s/
│   ├── portfolio.yaml
│   └── ingress.yaml
├── argocd/
│   └── application.yaml
└── README-DEPLOIEMENT.md
```

## Remarques de sécurité

L’image utilise un système de fichiers racine en lecture seule et un conteneur non privilégié. Les liens GitHub, LinkedIn, les coordonnées et les placeholders présents dans `site/index.html` et `site/cv.html` doivent être remplacés avant publication.
