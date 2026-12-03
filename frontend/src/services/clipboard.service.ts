export const copiarTexto = async (texto: string) => {

    if (!texto) return;

    await navigator.clipboard.writeText(texto);

};