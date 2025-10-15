# Microservices Backend Project

Ce projet utilise une architecture microservices avec Docker Compose pour orchestrer plusieurs services.

## Architecture

```
mon-projet/
├── docker-compose.yml          # Configuration principale Docker Compose
├── laravel/                    # Service Laravel (Licence Microservice)
│   ├── Dockerfile
│   ├── docker/
│   │   └── supervisord.conf
│   └── src/                    # Code Laravel
├── server/                     # Service Express Backend
│   ├── Dockerfile
│   └── src/                    # Code Node.js
├── gateway/                    # Service API Gateway
│   ├── Dockerfile
│   └── src/                    # Code de l'API Gateway
└── nginx/                      # Configuration Nginx
    ├── nginx.conf
    ├── default.conf
    └── laravel.conf
```

## Services

### 1. Laravel Service (Port 8000)

- **Technologie**: Laravel 10 + PHP 8.2 + Nginx
- **Fonctionnalité**: Gestion des licences
- **Base de données**: MySQL
- **URL**: http://localhost:8000

### 2. Express Backend Service (Port 9000)

- **Technologie**: Node.js + Express
- **Fonctionnalité**: API backend principal
- **Base de données**: MongoDB
- **URL**: http://localhost:9000

### 3. API Gateway Service (Port 3001)

- **Technologie**: Node.js + Express
- **Fonctionnalité**: Point d'entrée unique pour toutes les APIs
- **URL**: http://localhost:3001

### 4. Nginx Reverse Proxy (Port 80)

- **Fonctionnalité**: Proxy inverse et load balancing
- **URL**: http://localhost

## Bases de données

### MySQL (Port 3306)

- **Base de données**: licence_db
- **Utilisateur**: laravel
- **Mot de passe**: secret
- **phpMyAdmin**: http://localhost:8080

### MongoDB (Port 27017)

- **Base de données**: admin-dashboard
- **URL de connexion**: mongodb://mongodb:27017/admin-dashboard

## Outils de développement

### Mailpit (Port 8025)

- **Fonctionnalité**: Interception et visualisation des emails
- **URL**: http://localhost:8025

## Installation et démarrage

### Prérequis

- Docker
- Docker Compose

### Commandes

1. **Cloner le projet**

```bash
git clone <repository-url>
cd backEnd
```

2. **Démarrer tous les services**

```bash
docker-compose up -d
```

3. **Voir les logs**

```bash
docker-compose logs -f
```

4. **Arrêter les services**

```bash
docker-compose down
```

5. **Reconstruire les images**

```bash
docker-compose up -d --build
```

## URLs d'accès

- **API Gateway**: http://localhost/api/
- **Laravel Service**: http://localhost/license/
- **Express Backend**: http://localhost/backend/
- **phpMyAdmin**: http://localhost:8080
- **Mailpit**: http://localhost:8025
- **Health Check**: http://localhost/health

## Variables d'environnement

Les variables d'environnement sont configurées dans le fichier `docker-compose.yml` pour chaque service.

### Laravel

- `DB_HOST`: mysql
- `DB_DATABASE`: licence_db
- `DB_USERNAME`: laravel
- `DB_PASSWORD`: secret

### Express Backend

- `MONGO_URL`: mongodb://mongodb:27017/admin-dashboard
- `JWT_SECRET`: your_jwt_secret_key_here

### API Gateway

- `EXPRESS_SERVICE_URL`: http://server:9000
- `LICENSE_SERVICE_URL`: http://laravel:8000

## Développement

### Ajouter un nouveau service

1. Créer un nouveau dossier dans la racine
2. Ajouter un Dockerfile
3. Ajouter le service dans `docker-compose.yml`
4. Configurer les routes dans `nginx/default.conf`

### Modifier la configuration Nginx

Les fichiers de configuration se trouvent dans le dossier `nginx/`:

- `nginx.conf`: Configuration principale
- `default.conf`: Configuration des routes
- `laravel.conf`: Configuration spécifique à Laravel

## Troubleshooting

### Problèmes courants

1. **Ports déjà utilisés**

   - Vérifier qu'aucun service n'utilise les ports 80, 8000, 9000, 3001, 3306, 27017
   - Modifier les ports dans `docker-compose.yml` si nécessaire

2. **Problèmes de permissions**

   - Exécuter `docker-compose down` puis `docker-compose up -d --build`

3. **Base de données non accessible**
   - Vérifier que les services de base de données sont démarrés
   - Consulter les logs: `docker-compose logs mysql` ou `docker-compose logs mongodb`

### Logs des services

```bash
# Logs d'un service spécifique
docker-compose logs -f laravel
docker-compose logs -f server
docker-compose logs -f gateway
docker-compose logs -f nginx

# Logs de tous les services
docker-compose logs -f
```

## Structure des volumes

- `mysql_data`: Données persistantes MySQL
- `mongodb_data`: Données persistantes MongoDB
- Volumes de code source pour le développement en temps réel

## Sécurité

- Les services utilisent des utilisateurs non-root dans les conteneurs
- Headers de sécurité configurés dans Nginx
- Rate limiting activé
- Variables d'environnement sensibles externalisées
