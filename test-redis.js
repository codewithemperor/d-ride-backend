import redis from './src/config/redis.js';

async function testRedis() {
  try {
    console.log('í·ª Testing Redis connection...');
    
    // Test basic operations
    await redis.set('test:key', 'Hello from D-Ride!');
    const result = await redis.get('test:key');
    console.log('âœ… Redis SET/GET test:', result);
    
    // Test JSON operations
    const testData = { message: 'Hello D-Ride!', timestamp: Date.now() };
    await redis.set('test:json', JSON.stringify(testData));
    const jsonResult = JSON.parse(await redis.get('test:json'));
    console.log('âœ… Redis JSON test:', jsonResult);
    
    // Test TTL operations
    await redis.setex('test:ttl', 10, 'This will expire in 10 seconds');
    const ttl = await redis.ttl('test:ttl');
    console.log('âœ… Redis TTL test:', ttl, 'seconds');
    
    // Test exists
    const exists = await redis.exists('test:key');
    console.log('âœ… Redis EXISTS test:', exists ? 'Key exists' : 'Key does not exist');
    
    // Cleanup
    await redis.del('test:key', 'test:json', 'test:ttl');
    console.log('âœ… Test data cleaned up');
    
    console.log('í¾‰ All Redis tests passed!');
    process.exit(0);
    
  } catch (error) {
    console.error('âŒ Redis test failed:', error);
    process.exit(1);
  }
}

testRedis();
