const { execSync } = require('child_process');
try {
    execSync('npx vite build --clearScreen false', { encoding: 'utf-8', stdio: 'pipe' });
    console.log('SUCCESS');
} catch (e) {
    const fs = require('fs');
    fs.writeFileSync('build-error.txt', e.stdout + '\n' + e.stderr);
    console.log('ERROR WRITTEN TO build-error.txt');
}
