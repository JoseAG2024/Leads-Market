import logging
import os
import sys

# Códigos ANSI para colores en terminal
class ColorFormatter(logging.Formatter):
    GREY = "\x1b[38;20m"
    CYAN = "\x1b[36;20m"
    YELLOW = "\x1b[33;20m"
    RED = "\x1b[31;20m"
    BOLD_RED = "\x1b[31;1m"
    RESET = "\x1b[0m"
    FORMAT = "[%(asctime)s] [%(levelname)s] [%(name)s]: %(message)s"

    FORMATS = {
        logging.DEBUG: GREY + FORMAT + RESET,
        logging.INFO: CYAN + FORMAT + RESET,
        logging.WARNING: YELLOW + FORMAT + RESET,
        logging.ERROR: RED + FORMAT + RESET,
        logging.CRITICAL: BOLD_RED + FORMAT + RESET
    }

    def format(self, record):
        log_fmt = self.FORMATS.get(record.levelno)
        formatter = logging.Formatter(log_fmt, datefmt="%Y-%m-%d %H:%M:%S")
        return formatter.format(record)

# Configuración de directorios
_LOG_DIR = 'logs'
if not os.path.exists(_LOG_DIR):
    os.makedirs(_LOG_DIR)

_LOG_FILE = os.path.join(_LOG_DIR, 'tecnico.log')

# Detectar si queremos log detallado
# Se puede activar con la flag --log-detallado que pasaremos como variable de entorno
is_detailed = os.environ.get('DETAILED_LOG', '0') == '1'
log_level = logging.DEBUG if is_detailed else logging.INFO

# Configurar el logger principal
logger = logging.getLogger('crm_maps')
logger.setLevel(log_level)

# Handler para consola (con colores)
console_handler = logging.StreamHandler(sys.stdout)
console_handler.setFormatter(ColorFormatter())

# Handler para archivo (sin colores para que sea estándar)
file_handler = logging.FileHandler(_LOG_FILE)
file_formatter = logging.Formatter(
    "[%(asctime)s] [%(levelname)s] [%(name)s]: %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S"
)
file_handler.setFormatter(file_formatter)

# Evitar duplicidad de handlers si se recarga el módulo
if not logger.handlers:
    logger.addHandler(console_handler)
    logger.addHandler(file_handler)

tecnico_log = logger

def log_evento(mensaje: str, nivel: str = 'info') -> None:
    """Mantiene compatibilidad con el sistema anterior."""
    if nivel == 'info':
        logger.info(mensaje)
    elif nivel == 'warning':
        logger.warning(mensaje)
    elif nivel == 'error':
        logger.error(mensaje)
    elif nivel == 'debug':
        logger.debug(mensaje)
