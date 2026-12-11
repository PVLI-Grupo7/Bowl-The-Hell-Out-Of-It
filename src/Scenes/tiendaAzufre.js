import Inventario from '../Game_Objects/inventario.js';
import Boton from '../Game_Objects/Boton.js';

export default class tiendaAzufre extends Phaser.Scene {

    constructor() {
        super({ key: "tiendaAzufre"});
    }

    init(data) {
        this.previousScene = data.previousScene;    //necesario para guardar el nombre de la escena en la que pausamos
    }

    create() {

        this.gM = this.registry.get("gameManager");

        //obtengo el inventario y el jugador
        if(!this.registry.has("inventario"))
            this.registry.set("inventario", new Inventario());
        this.inventario = this.registry.get("inventario");

        //texto con el dinero 
        this.add.image(this.scale.width/2 - 30, this.scale.height/4 - 10, "monedaAzufre").setScale(2.5).setDepth(5);
        this.Dinero = this.add.text(this.scale.width/2 - 4, this.scale.height/4 - 10, "" + this.inventario.checkSulfur(),{font: "bold 30px Arial", color: "#ffe066", stroke: "#2a0800", strokeThickness: 5});
        this.Dinero.setOrigin(0,0.5);
        this.Dinero.setDepth(5);

        //imagen preview del personaje, se inicializa por default en el personaje inicial
        this.preview = this.add.sprite(this.scale.width/6, this.scale.height/3, "petra");
        this.preview.play("petra_idle");
        this.preview.setScale(3);
        this.preview.setDepth(10);

        this.portrait = this.add.image(this.scale.width - 125, this.scale.height/2 + 50, "petraGrande");
        this.portrait.setDepth(10);

        //texto con la información del personaje
        this.textoInfo = this.add.text(this.scale.width/10 - 60, this.scale.height/2, "PETRA\n\nx1 reroll gratis\npor tienda\n\nBola base: normal"
            , {font: "20px Arial", color: "#ffffff"});
        this.textoInfo.setDepth(5);

        //Moneda que sale al lado del precio, y un texto invisible para medir donde acaba el precio
        this.monedaInfo = this.add.image(0, 0, "monedaAzufre").setScale(1.5).setDepth(5).setVisible(false);
        this.medidor = this.add.text(0, 0, "", {font: "20px Arial"}).setVisible(false);

        this.ancho = this.scale.width - this.scale.width/10;
        this.alto = this.scale.height - this.scale.height/10;
        this.contenedor = this.add.container(0, 0);
        this.mostrarTienda();
        this.contenedor.setDepth(0);

        //boton para volver al menu principal
        new Boton(this, this.scale.width/2, this.scale.height - 80, "VOLVER", () => {
            this.scene.start("MainMenu");
        });
    }

    mostrarTienda(){
        this.contenedor.removeAll(true);    //se limpia y se pone

        const fondo = this.add.rectangle(this.scale.width/2, this.scale.height/2, this.scale.width, this.scale.height, 0xbe6a2e);
        const tienda = this.add.text(this.scale.width/2, this.scale.height/10, "TIENDA DE PERSONAJES", {font: "48px Arial", color: "#ffffff"});
        tienda.setOrigin(0.5,0.5);
        this.contenedor.add(fondo);
        this.contenedor.add(tienda);

        const rectInfo = this.add.rectangle(this.scale.width/10 - 70, this.scale.height/2 - 20, 230, 250, 0x3e281a);
        rectInfo.setOrigin(0,0);
        this.contenedor.add(rectInfo);

        const petra = this.add.sprite(this.scale.width/2 - 70, this.scale.height/2 - 50, "petra");
        petra.setScale(3);
        petra.play("petra_idle");
        this.contenedor.add(petra);

        const goliath = this.add.sprite(this.scale.width/2 + 70, this.scale.height/2 - 50, "goliath");
        goliath.setScale(3);
        goliath.play("goliath_idle");
        this.contenedor.add(goliath);
        
        const mammon = this.add.sprite(this.scale.width/2 - 70, this.scale.height/2 + 100, "mammon");
        mammon.setScale(3);
        mammon.play("mammon_idle");
        this.contenedor.add(mammon);
        
        const azazel = this.add.sprite(this.scale.width/2 + 70, this.scale.height/2 + 100, "azazel");
        azazel.setScale(3);
        azazel.play("azazel_idle");
        this.contenedor.add(azazel);

        const personajes = [
            { id: "petra", precio : 0 , imagen: petra, portrait: "petraGrande", textura: "petra", animacion: "petra_idle", texto: "PETRA\n\nx1 reroll gratis\npor tienda\n\nBola base: normal"},
            { id: "goliath", precio : 50, imagen: goliath, portrait: "goliathGrande", textura: "goliath", animacion: "goliath_idle", texto: "GOLIATH: 50\n\nTamaño de piedras\nreducido en un 50%,\n+30% de posibilidad\nde encontrar Pin Misil\ny Bola Pesada en\ntienda\n\nBola base: gulosa"},
            { id: "mammon", precio : 75, imagen: mammon, portrait: "mammonGrande", textura: "mammon", animacion: "mammon_idle", texto: "MAMMON: 75\n\nDinero extra inicial,\nposible descuento en\ntienda, +30% de\nposibilidad de encontrar\nPin Diamante en tienda\n\nBola base: codiciosa"},
            { id: "azazel", precio : 100, imagen: azazel, portrait: "azazelGrande", textura: "azazel", animacion: "azazel_idle", texto: "AZAZEL: 100\n\nPrimera bola de cada\nset inmune al magma,\n+30% de posibilidad de\nencontrar Bolas de Ira\ny lujuria en tienda\n\nBola base: irascible"}
        ];

        personajes.forEach(p =>{
            //añado los bordes a cada imagen
            p.borde = this.add.rectangle(
                p.imagen.x, p.imagen.y, p.imagen.displayWidth + 10, p.imagen.displayHeight + 10, 0xffffff);

            p.borde.setStrokeStyle(4, 0xffffff);
            p.borde.setFillStyle(0x000000, 0);
            this.contenedor.add(p.borde);

            //aqui las voy a transformar en imagenes interactivas
            p.imagen.setInteractive({ useHandCursor: true });
            //se muestra el personaje en preview
            p.imagen.on("pointerover", () => {
                if (!(this.portrait.texture.key == p.portrait)){
                    this.preview.setTexture(p.textura);
                    this.preview.play(p.animacion);
                    this.textoInfo.setText(p.texto);
                    this.colocarMonedaInfo(p);
                    this.muestraPortrait(p.portrait);
                }
            });

            p.imagen.on("pointerdown", () => {
                //Si el pj ya esta comprado solo lo selecciona
                if(this.gM.isUnlocked(p.id))
                    this.gM.selectPj(p.id);
                //SIno, y le da el dinero, resta el precio al dinero que tenemos y lo desbloquea
                else if(!this.gM.isUnlocked(p.id) && this.inventario.checkSulfur() >= p.precio)
                {
                    this.inventario.modifySulfur(-p.precio);
                    this.gM.unlockPj(p.id);
                    this.gM.selectPj(p.id);
                    this.Dinero.setText("" + this.inventario.checkSulfur());

                    const guardados = JSON.parse(localStorage.getItem("personajesDesbloqueados")) || ["petra"];
                    if (!guardados.includes(p.id)) guardados.push(p.id);
                    localStorage.setItem("personajesDesbloqueados", JSON.stringify(guardados));
                    localStorage.setItem("personajeSeleccionado", p.id);
                }
                else if (console.log("No hay suficiente dinero"));

                this.actualizarSeleccion(personajes);
            });
        })

        //esto va a dibujar el reborde dependiendo del personaje que esté seleccionado
        this.actualizarSeleccion(personajes);
    }

    actualizarSeleccion(personajes) {
        personajes.forEach(p => {
            if (p.id === this.gM.pj) {
                // Reborde visible
                p.borde.setStrokeStyle(4, 0xffff00);
            }
            else {
                // Reborde invisible
                p.borde.setStrokeStyle(0, 0xffffff);
            }

            if(!this.gM.isUnlocked(p.id)){
                if (!p.unlockable){
                    p.unlockable = this.add.rectangle(
                    p.imagen.x, p.imagen.y, p.imagen.displayWidth + 10, p.imagen.displayHeight + 10, 0x000000, 0.5);
                }
            }
            else {
                if (p.unlockable) {
                    p.unlockable.destroy();
                    p.unlockable = null;
                }
            }
        });
    }
    
    //Pone la moneda justo despues del precio (primera linea del texto), si el personaje cuesta algo
    colocarMonedaInfo(p){
        if (p.precio <= 0) {
            this.monedaInfo.setVisible(false);
            return;
        }
        this.medidor.setText(p.texto.split("\n")[0]);
        this.monedaInfo.setPosition(this.textoInfo.x + this.medidor.width + 16, this.textoInfo.y + 12);
        this.monedaInfo.setVisible(true);
    }

    muestraPortrait(img){
        //esto para la animación del objeto, incluso si está en medio de una
        this.tweens.killTweensOf(this.portrait);

        const destinoX = this.scale.width - 125;
        const destinoY = this.scale.height/2 + 50;
        this.portrait.setAlpha(0);
        this.portrait.setTexture(img);
        this.portrait.setPosition(destinoX + 150, destinoY);

        this.tweens.add({
            targets: this.portrait,
            x: destinoX,
            alpha: 1,
            duration: 300,
            ease: "Power2"
        });
    }
}