# 🎧 Rhyon

> **Breezy** is the internal codename for **Rhyon**. The repository, solution and project folders keep the name Breezy.

![.NET 8](https://img.shields.io/badge/.NET-8-512BD4?logo=dotnet)
![React](https://img.shields.io/badge/React-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Tauri](https://img.shields.io/badge/Tauri-2-24C8DB?logo=tauri&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white)
![Azure Blob Storage](https://img.shields.io/badge/Azure%20Blob%20Storage-0078D4?logo=microsoftazure&logoColor=white)

Rhyon is a desktop app for music producers. It keeps the version history of your DAW projects, organizes your samples into sound packs, and lets you collaborate with other producers in shared sessions.

---

## 💡 The problem

Producers save files like `track_final_v2_REAL_final.flp`, keep samples scattered across folders, and swap audio over chats and file-sharing links where nothing stays organized. Rhyon puts project versions, samples and collaboration in one place.

---

## ✨ Features

### 📁 Project versioning
- Upload DAW projects and keep their full version history.
- Each version gets a SHA-256 fingerprint, so the same file can't be uploaded twice.
- Each version can have a changelog.

### 🎛️ Sound packs
- Group samples by genre, mood and category.
- Audio duration is detected automatically.
- Export a pack as a ZIP archive.

### 🤝 Collaboration sessions
- Join a session with a 6-character code.
- Two session types:
  - **Curated:** only the owner sees the submissions.
  - **Collaborative:** everyone sees everything.
- Participation history is kept. Leaving, removal and archiving are stored as state, not deleted.

### 🔐 Security
- JWT authentication, with passwords hashed using BCrypt.
- Ownership of every resource is checked on the server.

---

## 🛠️ Tech stack

| Area | Technologies |
|---|---|
| Desktop app | Tauri 2, React, TypeScript |
| Backend | .NET 8, ASP.NET Core, MediatR |
| Database | PostgreSQL, Entity Framework Core |
| Storage | Azure Blob Storage (Azurite locally) |
| Auth | JWT, BCrypt |
| Testing | xUnit |

---

## 🏗️ Architecture

Clean Architecture with four layers and CQRS through MediatR: commands change state, queries only read.

```mermaid
flowchart LR
    Client["🖥️ Tauri desktop
