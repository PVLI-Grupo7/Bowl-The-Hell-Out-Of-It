export default class GameManager{
    constructor(){
        this.pj = "petra";
        this.pjUnlocked = ["petra"];
        this.level = 0;

        this.tutorialFirstTime = true;

        this.pasivas = {
            petra : {rerollGratis : 1},
            goliath : {reduccionPiedras : 0.5, extraBolaGulosa : 0.33, extraPinMisil : 0.33},
            mammon : {monedasIniciales : 3, probRebaja : 0.5, extraPinDiamante : 0.3},
            azazel : {primeraBolaInmuneMagma : 1, extraBolaIra : 0.33, extraBolaLujuria : 0.33}
        };

        this.bolaInicial = {
            petra : "NormalBall",
            goliath : "GulaBall",
            mammon : "CodiciaBall",
            azazel : "IraBall"
        }

        this.loadGame();
    }

    //Si id esta en el array o no
    isUnlocked(id){
        return this.pjUnlocked.includes(id);
    }

    //Si id no esta en el array lo incluyo
    unlockPj(id){
        if(!this.isUnlocked(id)){
            this.pjUnlocked.push(id);
            this.saveGame();
        }
    }

    //Para cambiar de personaje
    selectPj(id){
        if(this.isUnlocked(id))
            this.pj = id;
    }

    //Si el pj tiene esa pasiva, devuelve el numero, sino 0
    getPasiva(nombre){
        if(this.pasivas[this.pj][nombre] !== undefined) return this.pasivas[this.pj][nombre];
        return 0;
    }

    getBolaInicial(){
        return this.bolaInicial[this.pj];
    }

    getBolaInicialID(){
        let id = this.bolaInicial[this.pj];
        switch(id){
            case "NormalBall": return "Bnom";
            case "GulaBall": return "Bgul";
            case "CodiciaBall":return "Bcod";
            case "IraBall": return "Bira"
        }
    }

    saveGame(){
        localStorage.setItem("desbloqueados", JSON.stringify(this.pjUnlocked));
        localStorage.setItem("tutorial", JSON.stringify(this.tutorialFirstTime));
    }

    loadGame(){
        const characters = localStorage.getItem("desbloqueados");
        const tut = localStorage.getItem("tutorial");
        
        if(characters !== null){
            this.pjUnlocked = JSON.parse(characters);
        }

        if(tut !== null){
            this.tutorialFirstTime = JSON.parse(tut);
        }
    }

    startGame(registry){
        //Guardamos el nivel en el que empieza
        this.level = 0;
        registry.set("level", 0);
    }

    markTutorial(){
        this.tutorialFirstTime = false;
        this.saveGame();
    }
}