

import { exec, spawn } from 'child_process';
import { createWriteStream, existsSync } from 'fs';
import path from 'path';
import fs from 'fs/promises';
import { NextResponse } from 'next/server';
import formidable from 'formidable';
import { IncomingForm } from 'formidable';
import { pipeline } from 'stream/promises';
import unzipper from 'unzipper';

const DISCORD_BOTS_DIR = path.resolve(process.cwd(), 'discord-bots');
const MC_SERVER_DIR = path.resolve(process.cwd(), 'minecraft-server');
const processes = {};
const logs = {};

// ...existing code...

export async function POST(request) {
  let data;
  let files = null;
  const contentType = request.headers.get('content-type') || '';
  if (contentType.includes('multipart/form-data')) {
    // Handle file upload for FiveM
    const form = new IncomingForm({ multiples: false, keepExtensions: true });
    const parsed = await new Promise((resolve, reject) => {
      form.parse(request, (err, fields, files) => {
        if (err) reject(err);
        else resolve({ fields, files });
      });
    });
    data = parsed.fields;
    files = parsed.files;
  } else {
    data = await request.json();
  }
  const { type, language, repo, envVars, siteName, fivemName } = data;
  // FiveM server deployment
  if (type === 'fivem' && files && files.fivemZip && fivemName) {
    try {
      const FIVEM_DIR = path.resolve(process.cwd(), 'fivem-servers');
      await fs.mkdir(FIVEM_DIR, { recursive: true });
      const serverId = Date.now().toString();
      const serverDir = path.join(FIVEM_DIR, fivemName + '-' + serverId);
      await fs.mkdir(serverDir);
      // Extract uploaded zip to serverDir
      const zipPath = files.fivemZip.filepath;
      await pipeline(
        createReadStream(zipPath),
        unzipper.Extract({ path: serverDir })
      );
      // Start FiveM server (assumes run.cmd or run.sh is present)
      let entry = existsSync(path.join(serverDir, 'run.cmd')) ? 'run.cmd' : (existsSync(path.join(serverDir, 'run.sh')) ? 'run.sh' : null);
      if (!entry) throw new Error('No run.cmd or run.sh found in uploaded files.');
      const proc = spawn(entry, [], { cwd: serverDir, shell: true });
      processes[serverId] = proc;
      logs[serverId] = '';
      proc.stdout.on('data', (data) => {
        logs[serverId] += data.toString();
      });
      proc.stderr.on('data', (data) => {
        logs[serverId] += data.toString();
      });
      proc.on('close', (code) => {
        logs[serverId] += `\nProcess exited with code ${code}`;
      });
      return NextResponse.json({ id: serverId, output: `FiveM server started. Dashboard: /fivem/${serverId}` });
    } catch (err) {
      return NextResponse.json({ error: err.message }, { status: 500 });
    }
  }

  if (type === 'minecraft') {
    try {
      const jarPath = await ensureMinecraftServerJar();
      await writeEula();
      const id = Date.now().toString();
      const proc = spawn('java', ['-Xmx1024M', '-Xms1024M', '-jar', jarPath, 'nogui'], {
        cwd: MC_SERVER_DIR,
      });
      processes[id] = proc;
      logs[id] = '';
      proc.stdout.on('data', (data) => {
        logs[id] += data.toString();
      });
      proc.stderr.on('data', (data) => {
        logs[id] += data.toString();
      });
      proc.on('close', (code) => {
        logs[id] += `\nProcess exited with code ${code}`;
      });
      return NextResponse.json({ id, output: 'Minecraft server started.' });
    } catch (err) {
      return NextResponse.json({ error: err.message }, { status: 500 });
    }
  }

  if (type === 'discord-bot' && repo && language === 'JavaScript') {
    try {
      await fs.mkdir(DISCORD_BOTS_DIR, { recursive: true });
      const botId = Date.now().toString();
      const botDir = path.join(DISCORD_BOTS_DIR, botId);
      await fs.mkdir(botDir);
      // Clone the repo
      await new Promise((resolve, reject) => {
        exec(`git clone ${repo} .`, { cwd: botDir }, (err, stdout, stderr) => {
          if (err) reject(stderr || err);
          else resolve(stdout);
        });
      });
      // Write environment variables to .env
      if (Array.isArray(envVars) && envVars.length > 0) {
        const envContent = envVars.filter(v => v.key).map(v => `${v.key}=${v.value}`).join('\n');
        await fs.writeFile(path.join(botDir, '.env'), envContent);
      }
      // Install dependencies
      await new Promise((resolve, reject) => {
        exec('npm install', { cwd: botDir }, (err, stdout, stderr) => {
          if (err) reject(stderr || err);
          else resolve(stdout);
        });
      });
      // Start the bot (assumes entry is index.js)
      const proc = spawn('node', ['index.js'], { cwd: botDir });
      processes[botId] = proc;
      logs[botId] = '';
      proc.stdout.on('data', (data) => {
        logs[botId] += data.toString();
      });
      proc.stderr.on('data', (data) => {
        logs[botId] += data.toString();
      });
      proc.on('close', (code) => {
        logs[botId] += `\nProcess exited with code ${code}`;
      });
      return NextResponse.json({ id: botId, output: 'Discord bot started.' });
    } catch (err) {
      return NextResponse.json({ error: err.message }, { status: 500 });
    }
  }

  // Website hosting
  if (type === 'website' && repo && siteName) {
    try {
      const SITES_DIR = path.resolve(process.cwd(), 'user-sites');
      await fs.mkdir(SITES_DIR, { recursive: true });
      const siteDir = path.join(SITES_DIR, siteName);
      await fs.mkdir(siteDir);
      // Clone the repo
      await new Promise((resolve, reject) => {
        exec(`git clone ${repo} .`, { cwd: siteDir }, (err, stdout, stderr) => {
          if (err) reject(stderr || err);
          else resolve(stdout);
        });
      });
      // Install dependencies
      await new Promise((resolve, reject) => {
        exec('npm install', { cwd: siteDir }, (err, stdout, stderr) => {
          if (err) reject(stderr || err);
          else resolve(stdout);
        });
      });
      // Build and start the site (assumes npm run build/start)
      await new Promise((resolve, reject) => {
        exec('npm run build', { cwd: siteDir }, (err, stdout, stderr) => {
          if (err) resolve(); // Not all sites need build
          else resolve(stdout);
        });
      });
      const proc = spawn('npm', ['start'], { cwd: siteDir });
      processes[siteName] = proc;
      logs[siteName] = '';
      proc.stdout.on('data', (data) => {
        logs[siteName] += data.toString();
      });
      proc.stderr.on('data', (data) => {
        logs[siteName] += data.toString();
      });
      proc.on('close', (code) => {
        logs[siteName] += `\nProcess exited with code ${code}`;
      });
      return NextResponse.json({ id: siteName, output: `Website hosted at /${siteName}` });
    } catch (err) {
      return NextResponse.json({ error: err.message }, { status: 500 });
    }
  }

  return NextResponse.json({ error: 'Unsupported type or missing repo/language.' }, { status: 400 });
}

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  if (!logs[id]) return NextResponse.json({ error: 'No such process.' }, { status: 404 });
  return NextResponse.json({ id, output: logs[id] });
}
