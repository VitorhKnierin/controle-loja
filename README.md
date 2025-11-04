# 🛍️ Controle Loja

Aplicação web para **gerenciamento de loja**, com controle de produtos, clientes, vendas e dashboard interativo com gráficos e indicadores.

Desenvolvida em **React + Firebase**, com cache offline, integração de imagens via **Cloudinary** e **PWA** para uso como aplicativo instalado.

---

## 🚀 Visão Geral

**Objetivo:** permitir o gerenciamento completo de uma loja física ou virtual — cadastro de produtos e clientes, registro de vendas e visão geral de resultados.

**Principais recursos:**
- Autenticação com Firebase Auth (rotas privadas)
- CRUD de produtos e clientes  
- Upload de imagens no Cloudinary (miniaturas otimizadas)
- Registro de vendas com cálculo automático e baixa de estoque
- Dashboard com totais e gráficos (Recharts)
- Suporte offline (Firestore persistent cache + Service Worker)
- PWA (instalável)
- Deploy no Firebase Hosting

---

## 🧠 Stack e Tecnologias

| Categoria | Tecnologias |
|------------|-------------|
| Front-end | React + Vite + React Router |
| Estado global | Context API (AppContext + AuthContext) |
| Back-end | Firebase (Auth + Firestore) |
| Imagens | Cloudinary |
| Gráficos | Recharts |
| PWA | Vite Plugin PWA + Workbox |
| Deploy | Firebase Hosting |

---

## 🗂️ Estrutura de Pastas
src/
main.jsx, App.jsx, App.css, index.css
pages/ (Dashboard.jsx, Products.jsx, Customers.jsx, Sales.jsx, Login.jsx + css)
components/ (ProductForm/List, CustomerForm/List, SaleForm/List, Navbar, HoverPreview.jsx)
context/ (AppContext.jsx, AuthContext.jsx, firebaseConfig.js, cloudinary.js)
public/ (ícones/manifest)
vite.config.js (React + VitePWA)

## 👤 Conta de Demonstração

Para testar o sistema online:

E-mail: teste@gmail.com

Senha: 123456