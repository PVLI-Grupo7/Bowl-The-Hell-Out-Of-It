// importamos los cuatro tipos de obstaculos que pueden invocar los enemigos
import { Roca, Magma, ArenaAlmas, VacioAura } from "./Obstaculos.js";

// clase base para todos los enemigos (hereda de Sprite de Phaser para que funcionen las animaciones)
export class Enemigo extends Phaser.GameObjects.Sprite {
    constructor(scene, x, y, texture, w, h, nombre = "Enemigo") {
        super(scene, x, y, texture);

        this.scene = scene;
        this.nombre = nombre;

        // ajustamos el tamano del sprite y lo anadimos a la escena
        this.setDisplaySize(w, h);
        this.scene.add.existing(this);

        // valores por defecto de puntos y recompensa
        this.puntaje = 100;
        this.recompensaAzufre = 1;

        this.infoObstaculo = "No invoca ningún obstáculo";
    }

    // guarda el obstaculo creado en el array de la escena para conectarlo luego con la bola
    registrarObstaculo(obstaculo) 
    {
        if (this.scene.obstaculosActivos) 
        {
            this.scene.obstaculosActivos.push(obstaculo);
        }
        return obstaculo;
    }

    invocaObstaculo() 
    {
        return null;
    }
}

// invoca dos rocas en la pista
export class DiablilloPetreo extends Enemigo {
    constructor(scene, x, y) {
        super(scene, x, y, "diablilloPacotilla", 96, 96, "Diablillo de pacotilla pétreo");
        this.play("diablilloPacotilla");
        this.puntaje = 100;
        this.recompensaAzufre = 1;
        this.infoObstaculo = "Diablillo de Pacotilla Pétreo:\nInvoca 2 Rocas en la pista que bloquean y hacen\n rebotar la bola";
    }

    // crea dos rocas con radio r y las registra en la escena
    invocaObstaculo(x1, y1, x2 = x1 + 80, y2 = y1 + 60, r = 15) {
        const roca1 = this.registrarObstaculo(new Roca(this.scene, x1, y1, r));
        const roca2 = this.registrarObstaculo(new Roca(this.scene, x2, y2, r));
        return [roca1, roca2];
    }
}

// invoca un obstaculo de magma que quema puntos de bolos
export class CuboLava extends Enemigo {
    constructor(scene, x, y) {
        super(scene, x, y, "cuboLava", 100, 100, "Cubo de lava");
        this.play("cuboLava");
        this.puntaje = 150;
        this.recompensaAzufre = 1;
        this.infoObstaculo = "Cubo de Lava:\nInvoca Magma. Si la bola pasa por encima,\nquema 2 de los bolos que tire y no puntúan.";
    }

    invocaObstaculo(x, y, r = 22) 
    {
        const magma = new Magma(this.scene, x, y, r);
        return this.registrarObstaculo(magma);
    }
}

// enemigo de arena: invoca arena de almas que frena la bola
export class DiabloMarchito extends Enemigo {
    constructor(scene, x, y) {
        super(scene, x, y, "diabloMarchito", 80, 80, "Diablo marchito");
        this.play("diabloMarchito");
        this.puntaje = 200;
        this.recompensaAzufre = 2;
        this.infoObstaculo = "Diablo Marchito:\nInvoca Arena de Almas, frena mucho\nla velocidad de la bola.";
    }

    invocaObstaculo(x, y, r = 30)
     {
        const arena = new ArenaAlmas(this.scene, x, y, r);
        return this.registrarObstaculo(arena);
    }
}


// invoca un vacio de aura que quita el aura a la siguiente bola
export class DiabloLaura extends Enemigo {
    constructor(scene, x, y) {
        super(scene, x, y, "diabloLaura", 120, 120, "Diablo Laura");
        this.play("diabloLaura");
        this.puntaje = 300;
        this.recompensaAzufre = 3;
        this.infoObstaculo = "Diablo Laura:\nInvoca un Vacío de Aura que le quita\nel aura y sus efectos a tu bola.";
    }

    invocaObstaculo(x, y, r = 20) {
        const vacio = new VacioAura(this.scene, x, y, r);
        return this.registrarObstaculo(vacio);
    }
}

export default Enemigo;