import Boton from '../Game_Objects/Boton.js';
import Inventario from '../Game_Objects/inventario.js';

export default class EscenaFinalJuego extends Phaser.Scene {
    constructor() {
        super
        (
        { key: "EscenaFinalJuego" });
    }

    init(data) 
    {
        this.victoria = data.victoria || false;
        this.esDemo = data.esDemo || false;
        this.puntos = data.puntos || 0;
        this.monedas = data.monedas || 0;
        this.azufre = data.azufre || 0;
    }

    create() 
    
    {
        const inventario = this.registry.get("inventario");
        const gm = this.registry.get("gameManager");

        this.crearFondo();
        this.add.rectangle(400, 300, 640, 460, 0x000000, 0.75);

        let textoTitulo = "HAS PERDIDO";
        let colorTitulo = "#ff4d4d";

        if (this.victoria) {
            textoTitulo = "¡LUCIFER DERROTADO!";
            colorTitulo = "#ffb347";
        }

        const titulo = this.add.text(400, 125, textoTitulo, {
            fontFamily: "Arial",
            fontSize: 44,
            fontStyle: "bold",
            color: colorTitulo,
            stroke: "#2a0800",
            strokeThickness: 8
        }).setOrigin(0.5);

        this.tweens.add({
            targets: titulo,
            scale: 1.04,
            duration: 1200,
            yoyo: true,
            repeat: -1,
            ease: "Sine.easeInOut"
        });

        let mensaje = "Te has quedado sin bolas...";
        if (this.victoria) {
        mensaje = "Te has pasado el juego :O";
        }

        this.add.text(400, 195, mensaje, {
            fontFamily: "Arial",
            fontSize: 20,
            color: "#ffe066",
            align: "center"
        }).setOrigin(0.5);

        // resumen de la partida
        const textoResumen =
            "Puntuación final: " + this.puntos + "\n" +
            "Monedas conseguidas: " + this.monedas + "\n" +
            "Pines de azufre ganados: +" + this.azufre;

        this.add.text(400, 300, textoResumen, {
            fontFamily: "Arial",
            fontSize: 24,
            color: "#ffffff",
            align: "center",
            lineSpacing: 10
        }).setOrigin(0.5);

        // pines de azufre totales arriba a la izquierda
        const azufreTotal = inventario ? inventario.checkSulfur() : this.azufre;
        this.add.image(32, 30, "monedaAzufre").setScale(2);
        this.add.text(54, 30, "" + azufreTotal, {
            fontFamily: "Arial",
            fontSize: 24,
            fontStyle: "bold",
            color: "#ffe066",
            stroke: "#2a0800",
            strokeThickness: 5
        }).setOrigin(0, 0.5);

        // botones a partir de la clase Boton
        const izq = this.scale.width / 2 - 135;
        const der = this.scale.width / 2 + 135;

        new Boton(this, izq, 440, "REINTENTAR",() => {this.resetearPartida(inventario, gm); this.scene.start("FinalScene");}, 230);

        new Boton(this, der, 440, "MENU INICIO", () => {this.resetearPartida(inventario, gm); this.scene.start("MainMenu");}, 230);
    }

    // fondo de derrota o victoria
    crearFondo() 
    {
        let fondo = "derrota";
        if (this.victoria) {
            fondo = "victoria";
        }
        this.add.image(0, 0, fondo).setOrigin(0, 0).setScale(4);
    }

    resetearPartida(inventario, gm) // resetea los datos de la partida para empezar sin nada
    {
        this.registry.set("level", 0);
        this.registry.set("statsPartida", 
        {
            puntosTotales: 0,
            plenos: 0,
            semiplenos: 0,
            nivelesCompletados: 0
        });

        if (inventario) {
            inventario.resetInventoryGame();
            if (gm) 
                {
                inventario.modifyMoney(gm.getPasiva("monedasIniciales"));

                inventario.addItem(gm.getBolaInicialID());

                inventario.addItem("Bnom");

                inventario.addItem("Bnom");
            }
        }
    }
}