# Autoatendimento Express via Pix (Modo Tela Cheia / Kiosk)

Interface responsiva em **tela cheia (`100vw x 100vh`)** pronta para rodar diretamente no navegador do tablet, sem molduras externas.

## Estrutura de Pastas

```text
autoatendimento-pix-fullscreen/
├── index.html        # Interface fullscreen (4 etapas da jornada)
├── css/
│   └── styles.css    # Animações do leitor e ajustes visuais
├── js/
│   ├── catalog.js    # Nome do supermercado e catálogo de produtos
│   └── app.js        # Carrinho, som de bip, Pix, NFC-e e botão Fullscreen
└── README.md         # Instruções rápidas
```

## Como rodar no Localhost

1. Extraia a pasta `autoatendimento-pix-fullscreen`.
2. Inicie o servidor local dentro da pasta:
   - **PHP:** `php -S 0.0.0.0:8080`
   - **Python:** `python -m http.server 8080`
3. Abra `http://SEU-IP:8080` no tablet e toque no ícone **`⛶`** no canto superior direito para expandir em tela cheia nativa.
