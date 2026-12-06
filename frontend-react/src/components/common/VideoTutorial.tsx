/** Video tutorial embebido (HTML5): recorre registro, catálogo, publicar, mensajes y venta con confirmación. */
export const VIDEO_TUTORIAL = {
    src: '/videos/market-road-demo.mp4',
    poster: '/videos/market-road-demo-poster.jpg',
    titulo: 'Video tutorial: cómo funciona Market-Road',
};

export default function VideoTutorial() {
    return (
        <figure className="mb-0" data-testid="video-tutorial">
            <div className="ratio ratio-16x9 rounded-3 overflow-hidden shadow-sm bg-dark">
                <video controls preload="metadata" playsInline poster={VIDEO_TUTORIAL.poster} title={VIDEO_TUTORIAL.titulo} aria-label={VIDEO_TUTORIAL.titulo}>
                    <source src={VIDEO_TUTORIAL.src} type="video/mp4" />
                    Tu navegador no puede reproducir el video. <a href={VIDEO_TUTORIAL.src}>Descárgalo aquí</a>.
                </video>
            </div>
            <figcaption className="small text-secondary mt-2">
                Duración: 50 segundos. Pasos: crear la cuenta, explorar el catálogo, publicar, conversar y hacer ofertas, marcar como vendido y confirmar la compra.
            </figcaption>
        </figure>
    );
}
