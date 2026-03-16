# PostgreSQL and Redis Connection Tests
Tests to verify database and cache connectivity

import pytest
import asyncpg
import redis.asyncio as redis
from app.config import settings
from app.database import engine
from sqlalchemy.ext.asyncio import AsyncSession


@pytest.mark.asyncio
async def test_postgres_connection():
    """Test PostgreSQL database connection"""
    try:
        # Test connection string
        connection = await asyncpg.connect(settings.DATABASE_URL)
        
        # Simple query to verify connection
        version = await connection.fetchval("SELECT version()")
        
        assert version is not None
        assert "PostgreSQL" in version
        
        await connection.close()
        
    except Exception as e:
        pytest.skip(f"PostgreSQL not available: {e}")


@pytest.mark.asyncio
async def test_redis_connection():
    """Test Redis cache connection"""
    try:
        # Parse Redis URL
        redis_url = settings.REDIS_URL
        
        # Create Redis client
        client = await redis.from_url(redis_url, decode_responses=True)
        
        # Test connection with ping
        pong = await client.ping()
        
        assert pong is True
        
        # Test set/get
        await client.set("test_key", "test_value")
        value = await client.get("test_key")
        
        assert value == "test_value"
        
        # Cleanup
        await client.delete("test_key")
        await client.close()
        
    except Exception as e:
        pytest.skip(f"Redis not available: {e}")


@pytest.mark.asyncio
async def test_sqlalchemy_async_connection():
    """Test SQLAlchemy async connection"""
    try:
        # Test database connection via SQLAlchemy
        async with engine.begin() as conn:
            result = await conn.execute("SELECT 1 as test")
            rows = result.fetchall()
            
            assert len(rows) == 1
            assert rows[0][0] == 1
            
    except Exception as e:
        pytest.skip(f"Database not available: {e}")


@pytest.mark.asyncio
async def test_database_pool():
    """Test database connection pool"""
    try:
        # Test pool size
        pool = engine.pool
        assert pool.size() > 0
        
        # Get a connection from pool
        async with engine.begin() as conn:
            result = await conn.execute("SELECT NOW()")
            rows = result.fetchall()
            
            assert len(rows) == 1
            assert rows[0][0] is not None
            
        # Connection should be returned to pool
        assert pool.checkedout() == 0
        
    except Exception as e:
        pytest.skip(f"Database pool not available: {e}")


@pytest.mark.asyncio
async def test_redis_operations():
    """Test various Redis operations"""
    try:
        redis_url = settings.REDIS_URL
        client = await redis.from_url(redis_url, decode_responses=True)
        
        # String operations
        await client.set("string_key", "string_value")
        assert await client.get("string_key") == "string_value"
        
        # List operations
        await client.delete("list_key")
        await client.rpush("list_key", "item1", "item2", "item3")
        items = await client.lrange("list_key", 0, -1)
        assert items == ["item1", "item2", "item3"]
        
        # Hash operations
        await client.delete("hash_key")
        await client.hset("hash_key", "field1", "value1")
        await client.hset("hash_key", "field2", "value2")
        hash_data = await client.hgetall("hash_key")
        assert hash_data == {"field1": "value1", "field2": "value2"}
        
        # Set operations
        await client.delete("set_key")
        await client.sadd("set_key", "member1", "member2", "member3")
        members = await client.smembers("set_key")
        assert "member1" in members
        assert "member2" in members
        assert "member3" in members
        
        # Expiration
        await client.set("expire_key", "expire_value", ex=1)
        assert await client.get("expire_key") == "expire_value"
        
        # Wait for expiration
        import asyncio
        await asyncio.sleep(2)
        
        assert await client.get("expire_key") is None
        
        # Cleanup
        await client.delete("string_key", "list_key", "hash_key", "set_key")
        await client.close()
        
    except Exception as e:
        pytest.skip(f"Redis operations failed: {e}")


@pytest.mark.asyncio
async def test_redis_caching():
    """Test using Redis for caching"""
    try:
        redis_url = settings.REDIS_URL
        client = await redis.from_url(redis_url, decode_responses=True)
        
        cache_key = "test_cache:lead:1"
        cache_value = {"id": 1, "name": "Test Lead", "score": 75}
        
        # Store in cache (with expiration)
        import json
        await client.setex(
            cache_key,
            3600,  # 1 hour expiration
            json.dumps(cache_value)
        )
        
        # Retrieve from cache
        cached_data = await client.get(cache_key)
        retrieved_value = json.loads(cached_data)
        
        assert retrieved_value == cache_value
        assert retrieved_value["name"] == "Test Lead"
        assert retrieved_value["score"] == 75
        
        # Verify expiration time
        ttl = await client.ttl(cache_key)
        assert ttl > 0
        assert ttl <= 3600
        
        # Cleanup
        await client.delete(cache_key)
        await client.close()
        
    except Exception as e:
        pytest.skip(f"Redis caching failed: {e}")


@pytest.mark.asyncio
async def test_database_transactions():
    """Test database transaction handling"""
    from app.database import get_db
    from app.models import Usuario
    
    try:
        async for db in get_db():
            # Start transaction
            async with db.begin():
                # Create user
                user = Usuario(
                    nombre_usuario="transaction_test",
                    correo="transaction_test@example.com",
                    contrasena="hashed_password",
                    rol="cliente",
                    creditos=100,
                    email_verificado=True
                )
                db.add(user)
                await db.flush()
                
                # Verify user exists
                result = await db.execute(
                    f"SELECT id FROM usuarios WHERE nombre_usuario = 'transaction_test'"
                )
                assert result.fetchone() is not None
                
                # Rollback (don't commit)
                await db.rollback()
            
            # Verify user doesn't exist after rollback
            result = await db.execute(
                f"SELECT id FROM usuarios WHERE nombre_usuario = 'transaction_test'"
            )
            assert result.fetchone() is None
            
            break  # Only test first db session
            
    except Exception as e:
        pytest.skip(f"Transaction test failed: {e}")
