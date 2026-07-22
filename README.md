# Synthèse S21 — API de gestion de comptes bancaires

API REST développée avec Node.js, Express et Mongoose. Elle permet à un utilisateur de gérer ses comptes bancaires et de suivre ses opérations.

## Prérequis

- Node.js (dernière version LTS)
- Une base de données MongoDB (locale ou via MongoDB Atlas)

## Installation

```
git clone <url-du-depot>
cd synthese-21
npm install
```

Créer un fichier `.env` à la racine à partir du modèle `.env.example` :

```
PORT=3000
MONGO_URI=mongodb://localhost:27017/synthese-21
TOKEN_SECRET=une_chaine_secrete_longue
JWT_EXPIRATION=86400
```

## Variables d'environnement

| Variable | Description |
| --- | --- |
| `PORT` | Port d'écoute du serveur |
| `MONGO_URI` | Chaîne de connexion à MongoDB |
| `TOKEN_SECRET` | Secret utilisé pour signer les JWT |
| `JWT_EXPIRATION` | Durée de validité du token en secondes |

## Démarrage

```
npm run dev
```

En production :

```
npm start
```

## Authentification

Les routes des comptes et des transactions sont protégées. Il faut envoyer le token reçu à la connexion dans l'en-tête :

```
Authorization: Bearer <token>
```

## Exemples d'appels

Inscription :

```
POST /api/auth/register
{
  "email": "jimmy@example.com",
  "password": "azerty12!"
}
```

Connexion :

```
POST /api/auth/login
{
  "email": "jimmy@example.com",
  "password": "azerty12!"
}
```

Créer un compte :

```
POST /api/accounts
Authorization: Bearer <token>
{
  "name": "Compte de Jimmy"
}
```

Ajouter une transaction :

```
POST /api/accounts/:accountId/transactions
Authorization: Bearer <token>
{
  "label": "Courses",
  "type": "debit",
  "amount": 42.5,
  "date": "2026-04-12T00:00:00.000Z",
  "payment_method": "Credit Card",
  "is_pending": false,
  "category": "Food"
}
```

Statistiques mensuelles (le mois est au format `YYYY-MM`) :

```
GET /api/accounts/:accountId/2026-04/Food
Authorization: Bearer <token>
```

## Routes de l'API

| Méthode | Route | Description |
| --- | --- | --- |
| POST | `/api/auth/register` | Inscription d'un utilisateur |
| POST | `/api/auth/login` | Connexion de l'utilisateur |
| POST | `/api/accounts` | Créer un compte bancaire |
| GET | `/api/accounts` | Voir tous ses comptes avec leur solde calculé |
| PATCH | `/api/accounts/:accountId` | Modifier un de ses comptes |
| DELETE | `/api/accounts/:accountId` | Supprimer un de ses comptes (suppression en cascade des transactions) |
| GET | `/api/accounts/global-balance` | Voir le solde cumulé de tous ses comptes |
| POST | `/api/accounts/:accountId/transactions` | Ajouter une transaction sur un compte |
| GET | `/api/accounts/:accountId/transactions` | Voir les transactions d'un compte avec son solde |
| PUT | `/api/accounts/:accountId/transactions/:transactionId` | Modifier une transaction |
| DELETE | `/api/accounts/:accountId/transactions/:transactionId` | Supprimer une transaction |
| GET | `/api/accounts/:accountId/transactions/pending` | Voir uniquement les transactions "À venir" |
| GET | `/api/accounts/:accountId/transactions/populated` | Voir les transactions avec les détails du compte parent |
| GET | `/api/accounts/:accountId/:month/:category` | Voir le total des dépenses d'un mois et d'une catégorie |

## Test avec Postman

Le fichier `postman_collection.json` situé à la racine du projet contient l'ensemble des routes. L'importer dans Postman, renseigner les variables `base_url`, `token`, `accountId` et `transactionId`, puis tester les routes.
