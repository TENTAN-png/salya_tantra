from contextlib import asynccontextmanager
import importlib
import pkgutil

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

import app.models  # noqa: F401 - register all SQLAlchemy models on Base.metadata
from app.core.config import settings
from app.core.database import Base, engine


@asynccontextmanager
async def lifespan(_: FastAPI):
    """Initialize database tables on application startup."""
    Base.metadata.create_all(bind=engine)
    yield


app = FastAPI(
    title=settings.PROJECT_NAME,
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def include_all_routers(application: FastAPI) -> None:
    """Discover and include all routers under app.api.routes with /api prefix."""
    try:
        import app.api.routes as routes_pkg
    except ImportError:
        return

    for module_info in pkgutil.iter_modules(routes_pkg.__path__):
        if module_info.name.startswith("_"):
            continue
        module = importlib.import_module(f"app.api.routes.{module_info.name}")
        router = getattr(module, "router", None)
        if router is None:
            continue

        if router.prefix.startswith(settings.API_V1_PREFIX):
            application.include_router(router)
        elif router.prefix:
            application.include_router(router, prefix=settings.API_V1_PREFIX)
        else:
            tag = module_info.name.replace("_", " ").title()
            application.include_router(
                router,
                prefix=f"{settings.API_V1_PREFIX}/{module_info.name.replace('_', '-')}",
                tags=[tag],
            )


include_all_routers(app)


@app.get("/")
def root() -> dict[str, str]:
    """Health and service identity root endpoint."""
    return {"name": settings.PROJECT_NAME, "status": "running"}
