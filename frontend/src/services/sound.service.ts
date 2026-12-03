let contextoAudio: AudioContext | null = null;


// PREPARAR AUDIO

export const prepararAudio = async () => {

    if (!contextoAudio || contextoAudio.state === 'closed') {
        contextoAudio = new AudioContext();
    }

    if (contextoAudio.state === 'suspended') {
        await contextoAudio.resume();
    }
};


// REPRODUCIR PITIDO

export const reproducirPitido = () => {

    if (!contextoAudio || contextoAudio.state !== 'running') {
        return;
    }

    const oscilador = contextoAudio.createOscillator();

    const volumen = contextoAudio.createGain();

    const tiempo = contextoAudio.currentTime;

    oscilador.type = 'sine';

    oscilador.frequency.setValueAtTime(1800, tiempo);

    volumen.gain.setValueAtTime(0.25, tiempo);

    volumen.gain.exponentialRampToValueAtTime(
        0.001,
        tiempo + 0.15
    );

    oscilador.connect(volumen);

    volumen.connect(contextoAudio.destination);

    oscilador.onended = () => {
        oscilador.disconnect();
        volumen.disconnect();
    };

    oscilador.start(tiempo);

    oscilador.stop(tiempo + 0.15);
};


// LIBERAR AUDIO

export const liberarAudio = async () => {

    const contexto = contextoAudio;

    contextoAudio = null;

    if (contexto && contexto.state !== 'closed') {
        await contexto.close();
    }
};