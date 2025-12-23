# AI Debate Arena

Una aplicación web que permite comparar respuestas de múltiples modelos de lenguaje (LLMs) en tiempo real. Incluye dos modos de operación: **Debate** para comparar respuestas y **Ideas** para generar y clasificar ideas creativas.

## ✨ Características

- 🤖 **Múltiples proveedores de IA**: Soporte para OpenAI, Anthropic, xAI, Cerebras, Groq, ModelScope, Ollama y Nexus
- ⚡ **Streaming en tiempo real**: Las respuestas se muestran mientras se generan
- 🎯 **Modo Debate**: Compara las respuestas de diferentes modelos a una misma pregunta
- 💡 **Modo Ideas**: Genera ideas con múltiples modelos y un juez las clasifica
- 🌡️ **Control de temperatura**: Ajusta la creatividad de las respuestas
- 💾 **Persistencia local**: Las claves API y configuraciones se guardan en el navegador

## 🛠️ Tecnologías

- **Vite** - Build tool y servidor de desarrollo
- **React** - Librería de UI
- **TypeScript** - Tipado estático
- **Tailwind CSS** - Estilos utilitarios
- **shadcn/ui** - Componentes de UI
- **Framer Motion** - Animaciones
- **React Query** - Gestión de estado del servidor

## 📋 Prerrequisitos

- **Node.js** (v18 o superior) - [Instalar con nvm](https://github.com/nvm-sh/nvm#installing-and-updating)
- **npm** (incluido con Node.js)

## 🚀 Instalación

1. **Clonar el repositorio**:
   ```bash
   git clone https://github.com/zumberr/ai-debate-arena.git
   cd ai-debate-arena
   ```

2. **Instalar dependencias**:
   ```bash
   npm install
   ```

3. **Iniciar el servidor de desarrollo**:
   ```bash
   npm run dev
   ```

4. **Abrir en el navegador**: El servidor estará disponible en `http://localhost:8080`

## ⚙️ Configuración de API Keys

Las claves API se configuran directamente en la interfaz de la aplicación. Haz clic en el ícono de **configuración** (⚙️) en la esquina superior derecha para acceder al panel de configuración.

### Proveedores soportados

| Proveedor | Dónde obtener la API Key | Formato de la clave |
|-----------|--------------------------|---------------------|
| **OpenAI** | [platform.openai.com/api-keys](https://platform.openai.com/api-keys) | `sk-...` |
| **Anthropic** | [console.anthropic.com/settings/keys](https://console.anthropic.com/settings/keys) | `sk-ant-...` |
| **xAI (Grok)** | [console.x.ai](https://console.x.ai/) | `xai-...` |
| **Cerebras** | [cloud.cerebras.ai](https://cloud.cerebras.ai/) | `csk-...` |
| **Groq** | [console.groq.com/keys](https://console.groq.com/keys) | `gsk_...` |
| **ModelScope** | [modelscope.cn](https://modelscope.cn/) | `sk-...` |
| **Nexus** | [nexus.drexus.xyz/dashboard](https://nexus.drexus.xyz/dashboard) | `sk_...` |

### Modelos sin API Key

- **Ollama Local**: Requiere tener [Ollama](https://ollama.ai/) instalado y corriendo localmente en `http://localhost:11434`
- **Gemini REST**: Utiliza un endpoint público gratuito (puede tener límites de uso)

### Almacenamiento de claves

Las claves API se almacenan de forma segura en el `localStorage` del navegador. No se envían a ningún servidor excepto a los proveedores de IA correspondientes.

## 📜 Scripts disponibles

| Comando | Descripción |
|---------|-------------|
| `npm run dev` | Inicia el servidor de desarrollo en el puerto 8080 |
| `npm run build` | Genera la versión de producción en `/dist` |
| `npm run build:dev` | Genera build en modo desarrollo |
| `npm run preview` | Previsualiza la versión de producción localmente |
| `npm run lint` | Ejecuta ESLint para verificar el código |

## 📁 Estructura del proyecto

```
ai-debate-arena/
├── public/                 # Archivos estáticos
├── src/
│   ├── components/         # Componentes React
│   │   ├── ui/             # Componentes base (shadcn/ui)
│   │   ├── AggregatedResult.tsx
│   │   ├── ApiKeyInput.tsx
│   │   ├── IdeasModelCard.tsx
│   │   ├── ModelResultCard.tsx
│   │   └── ...
│   ├── hooks/              # Custom hooks
│   │   ├── useLocalStorage.ts
│   │   └── use-toast.ts
│   ├── lib/                # Utilidades y configuración
│   │   ├── llm-api.ts      # Funciones para llamar a las APIs de LLM
│   │   ├── types.ts        # Tipos TypeScript y configuración de modelos
│   │   └── utils.ts
│   ├── pages/              # Páginas de la aplicación
│   │   ├── Index.tsx       # Página principal
│   │   └── NotFound.tsx
│   ├── App.tsx             # Componente raíz
│   └── main.tsx            # Punto de entrada
├── index.html
├── package.json
├── tailwind.config.ts
├── tsconfig.json
└── vite.config.ts
```

## 🎮 Uso

### Modo Debate
1. Selecciona uno o más modelos haciendo clic en "Select models"
2. Escribe tu pregunta en el campo de texto
3. Presiona Enter o el botón de enviar
4. Las respuestas se mostrarán en tiempo real con puntuaciones comparativas

### Modo Ideas
1. Cambia al modo "Ideas" usando el toggle en el header
2. Selecciona los modelos que generarán ideas
3. Describe el problema o tema sobre el que necesitas ideas
4. Los modelos generarán ideas y un juez las clasificará automáticamente

## 🔧 Configuración avanzada

### Cambiar el puerto de desarrollo

El puerto por defecto es 8080. Para cambiarlo, edita `vite.config.ts`:
```typescript
server: {
  host: "::",
  port: 8080, // Cambia este valor al puerto que prefieras
},
```

### Usar con Ollama

1. Instala Ollama desde [ollama.ai](https://ollama.ai/)
2. Ejecuta un modelo: `ollama run llama3.2`
3. Asegúrate de que esté corriendo en `http://localhost:11434`
4. Selecciona "Ollama Local" en la aplicación

## 🤝 Contribuir

Las contribuciones son bienvenidas. Por favor, abre un issue para discutir cambios importantes antes de hacer un pull request.

## 📄 Licencia

Este proyecto está bajo la licencia MIT.
