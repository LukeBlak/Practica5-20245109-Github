export default function LoadingSpinner({ fullscreen = true, text = 'Cargando...' }) {
    return (
        <div className={`${fullscreen ? 'min-h-screen bg-gray-50 dark:bg-slate-950' : 'py-8'} flex items-center justify-center transition-colors`}>
            <div className="text-center">
                <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto"></div>
                <p className="mt-4 text-gray-600 dark:text-gray-300 font-medium">{text}</p>
            </div>
        </div>
    );
}