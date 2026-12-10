# Arquitectura — Bowl the hell out of it

Documento de arquitectura del proyecto realizado por **Larping the Studios** para la asignatura de PVLI (Universidad Complutense de Madrid).

## Estructura del repositorio

```text
Bowl-the-Hell-Out-Of-It/
├── index.html              # Página y canvas del juego
├── css/estilo.css          # Estilos de la página
├── lib/phaser.js           # Phaser
├── types/phaser.d.ts       # Tipos para el editor
├── GDD.md / GDD.pdf        # Documento de diseño
├── README.md
├── architecture.md         # Documento que describe la arquitectura de los documentos
└── src/
    ├── Game.js
    ├── Scenes/             # Una clase por pantalla del juego
    │   ├── BootScene.js        # Precarga de assets y animaciones
    │   ├── TutorialScene.js    # Introducción (solo sale la primera vez)
    │   ├── MainMenu.js
    │   ├── FinalScene.js       # Nivel (escena principal)
    │   ├── EscenaAlejandro.js  # Tienda entre niveles
    │   ├── tiendaAzufre.js     # Tienda de personajes
    │   ├── tiendaSkins.js      # Skins de bola
    │   ├── menuPausa.js        # Pausa, créditos y ajustes (overlay)
    │   └── EscenaBatalla.js, TrialSceneAdan.js, EscenaDiego.js, EscenaJavier.js  # Prototipos
    ├── Game_Objects/       # Entidades y lógica de dominio
    │   ├── GameManager.js, inventario.js      # Estado global
    │   ├── catalogo.js, Levels.js             # Datos (bolas, pines, niveles)
    │   ├── BowlingBall.js  + Auras/           # Bola base y 8 variantes
    │   ├── Pin.js, PinManager.js + Pines/     # Pines y sus efectos
    │   ├── Enemigos.js, Obstaculos.js         # Enemigos y obstáculos de pista
    │   ├── Player.js, ScoreBoard.js, railBolas.js, Wall.js     # Elementos visibles en el nivel
    │   ├── Dialogos.js, DialogosLogica.js     # Sistema de diálogos
    │   └── ItemTienda.js                      # Items visibles en tienda
    ├── Game_Art/           # Sprites, fondos y audio
    └── imagesMK/           # Imágenes para la documentación (README y GDD)
```