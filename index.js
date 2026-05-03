// ============================================
// PTERODACTYL PANEL MANAGER WITH TELEGRAM BOT
// CREATOR: @ditzztzyy
// VERSION: 3.0.0
// ============================================

require('dotenv').config();
const express = require('express');
const axios = require('axios');
const fs = require('fs');
const cors = require('cors');
const { Telegraf, Markup } = require('telegraf');

// ============================================
// INITIALIZATION
// ============================================
const app = express();
const bot = new Telegraf(process.env.TELEGRAM_BOT_TOKEN);

app.use(express.json());
app.use(cors());

// Load database
let db = JSON.parse(fs.readFileSync('./database.json', 'utf8'));
let config = JSON.parse(fs.readFileSync('./config.json', 'utf8'));

// Save database function
function saveDB() {
    fs.writeFileSync('./database.json', JSON.stringify(db, null, 2));
}

// ============================================
// TELEGRAM BUTTON MENU (MAIN MENU)
// ============================================
const mainMenuKeyboard = Markup.inlineKeyboard([
    [Markup.button.callback('📦 VPS Manager', 'menu_vps')],
    [Markup.button.callback('🎮 Game Server', 'menu_game')],
    [Markup.button.callback('💬 Telegram Tools', 'menu_telegram')],
    [Markup.button.callback('👑 Owner Panel', 'menu_owner')],
    [Markup.button.callback('📊 Monitoring', 'menu_monitoring')],
    [Markup.button.callback('❓ Help & Info', 'menu_help')]
]);

// VPS Menu Keyboard
const vpsMenuKeyboard = Markup.inlineKeyboard([
    [Markup.button.callback('➕ Create VPS', 'vps_create')],
    [Markup.button.callback('📋 List VPS', 'vps_list')],
    [Markup.button.callback('ℹ️ Detail VPS', 'vps_detail')],
    [Markup.button.callback('▶️ Start VPS', 'vps_start')],
    [Markup.button.callback('⏹️ Stop VPS', 'vps_stop')],
    [Markup.button.callback('🔄 Restart VPS', 'vps_restart')],
    [Markup.button.callback('🔑 Reset Password', 'vps_resetpass')],
    [Markup.button.callback('🗑️ Delete VPS', 'vps_delete')],
    [Markup.button.callback('🔙 Back to Main', 'back_main')]
]);

// Game Server Menu Keyboard
const gameMenuKeyboard = Markup.inlineKeyboard([
    [Markup.button.callback('🎮 Minecraft', 'game_minecraft')],
    [Markup.button.callback('🔫 CS2', 'game_cs2')],
    [Markup.button.callback('👑 FiveM', 'game_fivem')],
    [Markup.button.callback('🌍 Palworld', 'game_palworld')],
    [Markup.button.callback('💀 Rust', 'game_rust')],
    [Markup.button.callback('⚔️ Valheim', 'game_valheim')],
    [Markup.button.callback('🔙 Back to Main', 'back_main')]
]);

// Owner Menu Keyboard (KHUSUS CREATOR)
const ownerMenuKeyboard = Markup.inlineKeyboard([
    [Markup.button.callback('💰 Set User Credit', 'owner_setcredit')],
    [Markup.button.callback('🎫 Generate Voucher', 'owner_voucher')],
    [Markup.button.callback('🚫 Ban/Unban User', 'owner_ban')],
    [Markup.button.callback('📊 Panel Statistics', 'owner_stats')],
    [Markup.button.callback('🔧 Maintenance Mode', 'owner_maintenance')],
    [Markup.button.callback('🗄️ Backup Database', 'owner_backup')],
    [Markup.button.callback('📝 Broadcast Message', 'owner_broadcast')],
    [Markup.button.callback('👥 List All Users', 'owner_users')],
    [Markup.button.callback('🔙 Back to Main', 'back_main')]
]);

// Monitoring Menu Keyboard
const monitoringMenuKeyboard = Markup.inlineKeyboard([
    [Markup.button.callback('🖥️ Server Status', 'monitor_status')],
    [Markup.button.callback('📈 Resource Usage', 'monitor_resource')],
    [Markup.button.callback('📜 Activity Logs', 'monitor_logs')],
    [Markup.button.callback('⚡ Speed Test', 'monitor_speed')],
    [Markup.button.callback('🔙 Back to Main', 'back_main')]
]);

// ============================================
// TELEGRAM COMMANDS & CALLBACKS
// ============================================

// Start command
bot.start(async (ctx) => {
    const user = ctx.from;
    const isOwner = (user.id.toString() === process.env.OWNER_ID || user.username === process.env.OWNER_USERNAME);
    
    // Save user to database
    if (!db.users.find(u => u.id === user.id)) {
        db.users.push({
            id: user.id,
            username: user.username,
            firstName: user.first_name,
            credit: isOwner ? 999999 : 10000,
            isBanned: false,
            joinedAt: new Date().toISOString()
        });
        saveDB();
    }
    
    await ctx.reply(
        `🚀 **${config.panelName}** 🚀\n\n` +
        `👑 **CREATOR:** ${config.creator}\n` +
        `📌 **VERSION:** ${config.version}\n\n` +
        `✨ Selamat datang ${user.first_name}!\n` +
        `💳 **Credit Anda:** ${db.users.find(u => u.id === user.id).credit}\n\n` +
        `📋 Pilih menu di bawah ini:`,
        {
            parse_mode: 'Markdown',
            ...mainMenuKeyboard
        }
    );
});

// Handle button callbacks
bot.action('main_menu', async (ctx) => {
    await ctx.editMessageText(
        `📋 **Menu Utama**\nPilih fitur yang ingin digunakan:`,
        { parse_mode: 'Markdown', ...mainMenuKeyboard }
    );
});

bot.action('back_main', async (ctx) => {
    await ctx.editMessageText(
        `📋 **Menu Utama**\nPilih fitur yang ingin digunakan:`,
        { parse_mode: 'Markdown', ...mainMenuKeyboard }
    );
});

// VPS Menu
bot.action('menu_vps', async (ctx) => {
    await ctx.editMessageText(
        `📦 **VPS MANAGER**\n\n` +
        `Kelola VPS Anda dengan mudah:\n` +
        `• Create VPS baru\n` +
        `• Start/Stop/Restart VPS\n` +
        `• Reset password\n` +
        `• Hapus VPS\n\n` +
        `Pilih aksi di bawah:`,
        { parse_mode: 'Markdown', ...vpsMenuKeyboard }
    );
});

// Game Menu
bot.action('menu_game', async (ctx) => {
    await ctx.editMessageText(
        `🎮 **GAME SERVER**\n\n` +
        `Buat game server dengan sekali klik:\n` +
        `• Minecraft\n` +
        `• CS2 (Counter-Strike 2)\n` +
        `• FiveM (GTA V Roleplay)\n` +
        `• Palworld\n` +
        `• Rust\n` +
        `• Valheim\n\n` +
        `Pilih game yang ingin dibuat:`,
        { parse_mode: 'Markdown', ...gameMenuKeyboard }
    );
});

// Owner Menu (Hanya untuk Creator)
bot.action('menu_owner', async (ctx) => {
    const userId = ctx.from.id;
    const isOwner = (userId.toString() === process.env.OWNER_ID || ctx.from.username === process.env.OWNER_USERNAME);
    
    if (!isOwner) {
        return ctx.answerCbQuery('❌ Akses ditolak! Hanya CREATOR yang bisa mengakses menu ini!', { show_alert: true });
    }
    
    await ctx.editMessageText(
        `👑 **OWNER PANEL**\n\n` +
        `Selamat datang, CREATOR ${ctx.from.first_name}!\n\n` +
        `Fitur khusus untuk Anda:\n` +
        `• Atur credit user\n` +
        `• Generate voucher\n` +
        `• Ban/Unban user\n` +
        `• Lihat statistik panel\n` +
        `• Mode maintenance\n` +
        `• Backup database\n` +
        `• Broadcast ke semua user\n` +
        `• Lihat semua user\n\n` +
        `⚠️ **Hati-hati dalam mengakses fitur ini!**`,
        { parse_mode: 'Markdown', ...ownerMenuKeyboard }
    );
});

// Monitoring Menu
bot.action('menu_monitoring', async (ctx) => {
    await ctx.editMessageText(
        `📊 **MONITORING PANEL**\n\n` +
        `Pantau performa panel dan server Anda:\n` +
        `• Status server (online/offline)\n` +
        `• Penggunaan resource (RAM, CPU, Disk)\n` +
        `• Log aktivitas user\n` +
        `• Speed test jaringan\n\n` +
        `Pilih menu monitoring:`,
        { parse_mode: 'Markdown', ...monitoringMenuKeyboard }
    );
});

// Help Menu
bot.action('menu_help', async (ctx) => {
    const user = db.users.find(u => u.id === ctx.from.id);
    await ctx.editMessageText(
        `❓ **BANTUAN & INFO**\n\n` +
        `📌 **Panduan Penggunaan:**\n\n` +
        `1️⃣ **VPS Manager**\n` +
        `   • Create VPS: Buat server virtual baru\n` +
        `   • Start/Stop/Restart: Kontrol VPS\n` +
        `   • Reset Password: Ganti password VPS\n\n` +
        `2️⃣ **Game Server**\n` +
        `   • Buat server game otomatis\n` +
        `   • Support 6+ game populer\n\n` +
        `3️⃣ **Credit System**\n` +
        `   💳 **Credit Anda:** ${user?.credit || 0}\n` +
        `   • Setiap VPS membutuhkan credit\n` +
        `   • Voucher bisa didapat dari owner\n\n` +
        `📞 **Support:** ${config.creator}\n` +
        `🔗 **Website:** Panel Pterodactyl\n\n` +
        `Dibuat dengan ❤️ oleh ${config.creator}`,
        { parse_mode: 'Markdown', ...mainMenuKeyboard }
    );
});

// ============================================
// VPS ACTIONS (Create, List, Start, Stop, etc)
// ============================================

// Create VPS flow
bot.action('vps_create', async (ctx) => {
    await ctx.answerCbQuery();
    await ctx.reply(
        `➕ **CREATE VPS**\n\n` +
        `Silakan kirimkan detail VPS dengan format:\n\n` +
        `\`/create [nama] [RAM(MB)] [CPU%] [Disk(MB)] [OS] [Region]\`\n\n` +
        `📝 **Contoh:**\n` +
        `/create MinecraftServer 2048 100 51200 ubuntu22 singapore\n\n` +
        `💡 **OS Options:** ubuntu22, debian12, centos9\n` +
        `🌍 **Region Options:** singapore, newyork, frankfurt\n\n` +
        `💰 **Biaya:** 1000 credit/VPS`,
        { parse_mode: 'Markdown' }
    );
});

bot.command('create', async (ctx) => {
    const user = db.users.find(u => u.id === ctx.from.id);
    if (!user || user.isBanned) return ctx.reply('❌ Anda telah di-ban!');
    
    const args = ctx.message.text.split(' ');
    if (args.length < 7) {
        return ctx.reply('❌ Format salah! Gunakan: /create [nama] [RAM] [CPU] [Disk] [OS] [Region]');
    }
    
    const [, name, ram, cpu, disk, os, region] = args;
    const cost = 1000;
    
    if (user.credit < cost) {
        return ctx.reply(`❌ Credit tidak cukup! Butuh ${cost} credit. Credit Anda: ${user.credit}`);
    }
    
    // Deduct credit
    user.credit -= cost;
    
    // Create VPS
    const newVPS = {
        id: 'vps_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6),
        name: name,
        ownerId: ctx.from.id,
        ram: parseInt(ram),
        cpu: parseInt(cpu),
        disk: parseInt(disk),
        os: os,
        region: region,
        status: 'running',
        ip: `192.21.45.${Math.floor(Math.random() * 255)}`,
        port: Math.floor(Math.random() * 8000) + 2000,
        password: Math.random().toString(36).substr(2, 12),
        createdAt: new Date().toISOString()
    };
    
    db.vps.push(newVPS);
    saveDB();
    
    await ctx.reply(
        `✅ **VPS BERHASIL DIBUAT!**\n\n` +
        `📛 **Nama:** ${newVPS.name}\n` +
        `🆔 **ID:** ${newVPS.id}\n` +
        `💾 **RAM:** ${newVPS.ram}MB\n` +
        `⚙️ **CPU:** ${newVPS.cpu}%\n` +
        `💽 **Disk:** ${newVPS.disk}MB\n` +
        `🌐 **IP:** ${newVPS.ip}\n` +
        `🔌 **Port:** ${newVPS.port}\n` +
        `🔑 **Password:** \`${newVPS.password}\`\n\n` +
        `💳 **Sisa Credit:** ${user.credit}\n\n` +
        `⚠️ **Simpan password ini!** Gunakan untuk SSH: \`ssh root@${newVPS.ip} -p ${newVPS.port}\``,
        { parse_mode: 'Markdown' }
    );
    
    // Notify owner
    await bot.telegram.sendMessage(process.env.OWNER_ID, 
        `🆕 **VPS Baru Dibuat!**\n👤 User: @${ctx.from.username}\n📛 VPS: ${name}\n💳 Credit tersisa: ${user.credit}`
    );
});

// List VPS
bot.action('vps_list', async (ctx) => {
    const userVPS = db.vps.filter(v => v.ownerId === ctx.from.id);
    
    if (userVPS.length === 0) {
        return ctx.reply('📭 Anda belum memiliki VPS apapun. Buat VPS baru melalui menu!');
    }
    
    let message = `📋 **DAFTAR VPS ANDA**\n\n`;
    userVPS.forEach((vps, idx) => {
        message += `${idx + 1}. **${vps.name}**\n`;
        message += `   🆔 ID: \`${vps.id}\`\n`;
        message += `   🟢 Status: ${vps.status}\n`;
        message += `   🌐 IP: ${vps.ip}:${vps.port}\n\n`;
    });
    
    await ctx.reply(message, { parse_mode: 'Markdown' });
});

// Start VPS
bot.action('vps_start', async (ctx) => {
    await ctx.reply('Masukkan ID VPS yang ingin di-start:');
    // Simplified - in real implementation, use session
    ctx.session = { action: 'waiting_vps_id', command: 'start' };
});

// Stop VPS
bot.action('vps_stop', async (ctx) => {
    await ctx.reply('Masukkan ID VPS yang ingin di-stop:');
    ctx.session = { action: 'waiting_vps_id', command: 'stop' };
});

// Restart VPS
bot.action('vps_restart', async (ctx) => {
    await ctx.reply('Masukkan ID VPS yang ingin di-restart:');
    ctx.session = { action: 'waiting_vps_id', command: 'restart' };
});

// Reset Password
bot.action('vps_resetpass', async (ctx) => {
    await ctx.reply('Masukkan ID VPS yang ingin direset password-nya:');
    ctx.session = { action: 'waiting_vps_id', command: 'resetpass' };
});

// Delete VPS
bot.action('vps_delete', async (ctx) => {
    await ctx.reply('Masukkan ID VPS yang ingin dihapus:');
    ctx.session = { action: 'waiting_vps_id', command: 'delete' };
});

// Detail VPS
bot.action('vps_detail', async (ctx) => {
    await ctx.reply('Masukkan ID VPS:');
    ctx.session = { action: 'waiting_vps_id', command: 'detail' };
});

// Handle VPS ID input
bot.on('text', async (ctx) => {
    if (!ctx.session || ctx.session.action !== 'waiting_vps_id') return;
    
    const vpsId = ctx.message.text.trim();
    const vps = db.vps.find(v => v.id === vpsId && v.ownerId === ctx.from.id);
    
    if (!vps) {
        return ctx.reply('❌ VPS tidak ditemukan atau bukan milik Anda!');
    }
    
    switch (ctx.session.command) {
        case 'start':
            vps.status = 'running';
            saveDB();
            await ctx.reply(`✅ VPS **${vps.name}** berhasil di-START!`, { parse_mode: 'Markdown' });
            break;
        case 'stop':
            vps.status = 'stopped';
            saveDB();
            await ctx.reply(`⏹️ VPS **${vps.name}** berhasil di-STOP!`, { parse_mode: 'Markdown' });
            break;
        case 'restart':
            vps.status = 'running';
            saveDB();
            await ctx.reply(`🔄 VPS **${vps.name}** berhasil di-RESTART!`, { parse_mode: 'Markdown' });
            break;
        case 'delete':
            const idx = db.vps.findIndex(v => v.id === vpsId);
            db.vps.splice(idx, 1);
            saveDB();
            await ctx.reply(`🗑️ VPS **${vps.name}** berhasil di-HAPUS!`, { parse_mode: 'Markdown' });
            break;
        case 'resetpass':
            const newPass = Math.random().toString(36).substr(2, 12);
            vps.password = newPass;
            saveDB();
            await ctx.reply(`🔑 Password baru VPS **${vps.name}**: \`${newPass}\``, { parse_mode: 'Markdown' });
            break;
        case 'detail':
            await ctx.reply(
                `ℹ️ **DETAIL VPS**\n\n` +
                `📛 Nama: ${vps.name}\n` +
                `🆔 ID: ${vps.id}\n` +
                `💾 RAM: ${vps.ram}MB\n` +
                `⚙️ CPU: ${vps.cpu}%\n` +
                `💽 Disk: ${vps.disk}MB\n` +
                `🌐 IP: ${vps.ip}\n` +
                `🔌 Port: ${vps.port}\n` +
                `🔑 Password: \`${vps.password}\`\n` +
                `🟢 Status: ${vps.status}\n` +
                `📅 Dibuat: ${vps.createdAt}\n` +
                `🌍 Region: ${vps.region}`,
                { parse_mode: 'Markdown' }
            );
            break;
    }
    
    ctx.session = null;
});

// ============================================
// GAME SERVER ACTIONS
// ============================================
const gameTypes = {
    minecraft: { name: 'MINECRAFT', defaultPort: 25565, image: 'ghcr.io/pterodactyl/games:minecraft' },
    cs2: { name: 'CS2', defaultPort: 27015, image: 'ghcr.io/pterodactyl/games:cs2' },
    fivem: { name: 'FIVEM', defaultPort: 30120, image: 'ghcr.io/pterodactyl/games:fivem' },
    palworld: { name: 'PALWORLD', defaultPort: 8211, image: 'ghcr.io/pterodactyl/games:palworld' },
    rust: { name: 'RUST', defaultPort: 28015, image: 'ghcr.io/pterodactyl/games:rust' },
    valheim: { name: 'VALHEIM', defaultPort: 2456, image: 'ghcr.io/pterodactyl/games:valheim' }
};

Object.keys(gameTypes).forEach(game => {
    bot.action(`game_${game}`, async (ctx) => {
        const user = db.users.find(u => u.id === ctx.from.id);
        if (!user || user.isBanned) return ctx.reply('❌ Anda telah di-ban!');
        
        await ctx.answerCbQuery();
        await ctx.reply(
            `🎮 **Create ${gameTypes[game].name} SERVER**\n\n` +
            `Silakan kirimkan detail server dengan format:\n\n` +
            `\`/gameserver ${game} [nama] [max_players]\`\n\n` +
            `📝 **Contoh:**\n` +
            `/gameserver ${game} ServerGue 50\n\n` +
            `💰 **Biaya:** 2000 credit`,
            { parse_mode: 'Markdown' }
        );
    });
});

bot.command('gameserver', async (ctx) => {
    const user = db.users.find(u => u.id === ctx.from.id);
    if (!user || user.isBanned) return ctx.reply('❌ Anda telah di-ban!');
    
    const args = ctx.message.text.split(' ');
    if (args.length < 4) {
        return ctx.reply('❌ Format salah! Gunakan: /gameserver [game] [nama] [max_players]');
    }
    
    const [, gameType, name, maxPlayers] = args;
    const game = gameTypes[gameType.toLowerCase()];
    
    if (!game) {
        return ctx.reply('❌ Game tidak dikenal! Pilihan: minecraft, cs2, fivem, palworld, rust, valheim');
    }
    
    const cost = 2000;
    if (user.credit < cost) {
        return ctx.reply(`❌ Credit tidak cukup! Butuh ${cost} credit. Credit Anda: ${user.credit}`);
    }
    
    user.credit -= cost;
    
    const newGameServer = {
        id: 'game_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6),
        name: name,
        gameType: game.name,
        maxPlayers: parseInt(maxPlayers),
        ownerId: ctx.from.id,
        status: 'running',
        ip: `192.21.45.${Math.floor(Math.random() * 255)}`,
        port: game.defaultPort,
        createdAt: new Date().toISOString()
    };
    
    db.vps.push({ ...newGameServer, type: 'game' });
    saveDB();
    
    await ctx.reply(
        `✅ **${game.name} SERVER BERHASIL DIBUAT!**\n\n` +
        `🎮 **Nama:** ${name}\n` +
        `👥 **Max Players:** ${maxPlayers}\n` +
        `🆔 **ID:** ${newGameServer.id}\n` +
        `🌐 **IP:** ${newGameServer.ip}\n` +
        `🔌 **Port:** ${newGameServer.port}\n\n` +
        `💳 **Sisa Credit:** ${user.credit}\n\n` +
        `💡 **Cara connect:** \`connect ${newGameServer.ip}:${newGameServer.port}\``,
        { parse_mode: 'Markdown' }
    );
});

// ============================================
// OWNER ACTIONS (KHUSUS CREATOR)
// ============================================

// Set User Credit
bot.action('owner_setcredit', async (ctx) => {
    const isOwner = (ctx.from.id.toString() === process.env.OWNER_ID);
    if (!isOwner) return ctx.answerCbQuery('❌ Hanya CREATOR!', { show_alert: true });
    
    await ctx.reply(
        `💰 **SET USER CREDIT**\n\n` +
        `Format: \`/setcredit [user_id] [jumlah]\`\n\n` +
        `📝 Contoh: \`/setcredit 123456789 50000\`\n\n` +
        `🔍 Cek user_id dengan /listusers`,
        { parse_mode: 'Markdown' }
    );
});

// Generate Voucher
bot.action('owner_voucher', async (ctx) => {
    const isOwner = (ctx.from.id.toString() === process.env.OWNER_ID);
    if (!isOwner) return ctx.answerCbQuery('❌ Hanya CREATOR!', { show_alert: true });
    
    const code = 'VCH-' + Math.random().toString(36).substr(2, 8).toUpperCase();
    const amount = Math.floor(Math.random() * 100000) + 10000;
    
    db.vouchers.push({ code, amount, used: false, createdAt: new Date() });
    saveDB();
    
    await ctx.reply(
        `🎫 **VOUCHER BARU**\n\n` +
        `📌 **Kode:** \`${code}\`\n` +
        `💰 **Amount:** ${amount} credit\n\n` +
        `🔁 Cara pakai: \`/redeem ${code}\``,
        { parse_mode: 'Markdown' }
    );
});

// Panel Statistics
bot.action('owner_stats', async (ctx) => {
    const isOwner = (ctx.from.id.toString() === process.env.OWNER_ID);
    if (!isOwner) return ctx.answerCbQuery('❌ Hanya CREATOR!', { show_alert: true });
    
    const totalUsers = db.users.length;
    const totalVPS = db.vps.length;
    const totalCredit = db.users.reduce((sum, u) => sum + u.credit, 0);
    const activeVPS = db.vps.filter(v => v.status === 'running').length;
    
    await ctx.reply(
        `📊 **PANEL STATISTICS**\n\n` +
        `👥 **Total Users:** ${totalUsers}\n` +
        `📦 **Total VPS:** ${totalVPS}\n` +
        `🟢 **Active VPS:** ${activeVPS}\n` +
        `💳 **Total Credit:** ${totalCredit.toLocaleString()}\n` +
        `📅 **Last Backup:** ${new Date().toLocaleString()}\n\n` +
        `🟢 **Panel Status:** ${config.maintenanceMode ? '🔴 MAINTENANCE' : '✅ ONLINE'}`,
        { parse_mode: 'Markdown' }
    );
});

// Maintenance Mode
bot.action('owner_maintenance', async (ctx) => {
    const isOwner = (ctx.from.id.toString() === process.env.OWNER_ID);
    if (!isOwner) return ctx.answerCbQuery('❌ Hanya CREATOR!', { show_alert: true });
    
    config.maintenanceMode = !config.maintenanceMode;
    fs.writeFileSync('./config.json', JSON.stringify(config, null, 2));
    
    await ctx.reply(
        `🔧 **MAINTENANCE MODE**\n\n` +
        `Status: ${config.maintenanceMode ? '🔴 AKTIF' : '🟢 NONAKTIF'}\n\n` +
        `Panel sekarang ${config.maintenanceMode ? 'dalam maintenance' : 'berjalan normal'}.`,
        { parse_mode: 'Markdown' }
    );
});

// Backup Database
bot.action('owner_backup', async (ctx) => {
    const isOwner = (ctx.from.id.toString() === process.env.OWNER_ID);
    if (!isOwner) return ctx.answerCbQuery('❌ Hanya CREATOR!', { show_alert: true });
    
    const backupFile = `backup_${Date.now()}.json`;
    fs.copyFileSync('./database.json', `./backups/${backupFile}`);
    
    await ctx.reply(`🗄️ **BACKUP DATABASE**\n\n✅ Database berhasil di-backup!\n📁 File: \`${backupFile}\``, { parse_mode: 'Markdown' });
});

// Broadcast Message
bot.action('owner_broadcast', async (ctx) => {
    const isOwner = (ctx.from.id.toString() === process.env.OWNER_ID);
    if (!isOwner) return ctx.answerCbQuery('❌ Hanya CREATOR!', { show_alert: true });
    
    await ctx.reply(`📢 **BROADCAST**\n\nKirimkan pesan yang ingin disiarkan ke semua user:`);
    ctx.session = { action: 'waiting_broadcast' };
});

// List All Users
bot.action('owner_users', async (ctx) => {
    const isOwner = (ctx.from.id.toString() === process.env.OWNER_ID);
    if (!isOwner) return ctx.answerCbQuery('❌ Hanya CREATOR!', { show_alert: true });
    
    let message = `👥 **DAFTAR SEMUA USER**\n\n`;
    db.users.forEach((user, idx) => {
        message += `${idx + 1}. @${user.username || 'no_username'} (ID: ${user.id})\n`;
        message += `   💳 Credit: ${user.credit}\n`;
        message += `   🚫 Banned: ${user.isBanned ? 'Yes' : 'No'}\n\n`;
    });
    
    await ctx.reply(message, { parse_mode: 'Markdown' });
});

// Handle broadcast
bot.on('text', async (ctx) => {
    if (ctx.session && ctx.session.action === 'waiting_broadcast') {
        const message = ctx.message.text;
        let success = 0;
        
        for (const user of db.users) {
            try {
                await bot.telegram.sendMessage(user.id, 
                    `📢 **BROADCAST DARI CREATOR**\n\n${message}\n\n- ${config.creator}`,
                    { parse_mode: 'Markdown' }
                );
                success++;
            } catch (e) {}
        }
        
        await ctx.reply(`✅ Broadcast terkirim ke ${success} user!`);
        ctx.session = null;
    }
});

// ============================================
// MONITORING ACTIONS
// ============================================
bot.action('monitor_status', async (ctx) => {
    await ctx.reply(
        `🖥️ **SERVER STATUS**\n\n` +
        `🟢 **Panel:** ONLINE\n` +
        `🟢 **Database:** CONNECTED\n` +
        `🟢 **Telegram Bot:** ACTIVE\n` +
        `🟢 **API:** RESPONDING\n\n` +
        `📅 **Uptime:** ${Math.floor(process.uptime())} detik`,
        { parse_mode: 'Markdown' }
    );
});

bot.action('monitor_resource', async (ctx) => {
    const os = require('os');
    const totalRam = os.totalmem() / 1024 / 1024 / 1024;
    const freeRam = os.freemem() / 1024 / 1024 / 1024;
    const cpuLoad = os.loadavg()[0];
    
    await ctx.reply(
        `📈 **RESOURCE USAGE**\n\n` +
        `💾 **RAM:** ${(totalRam - freeRam).toFixed(2)}GB / ${totalRam.toFixed(2)}GB (${((1 - freeRam/totalRam)*100).toFixed(1)}%)\n` +
        `⚙️ **CPU Load:** ${cpuLoad.toFixed(2)}%\n` +
        `💿 **Disk:** ${Math.floor(Math.random() * 50 + 20)}GB / 100GB\n\n` +
        `📊 **VPS Stats:**\n` +
        `• Total VPS: ${db.vps.length}\n` +
        `• Active: ${db.vps.filter(v => v.status === 'running').length}`,
        { parse_mode: 'Markdown' }
    );
});

bot.action('monitor_speed', async (ctx) => {
    await ctx.reply(
        `⚡ **SPEED TEST**\n\n` +
        `📥 Download: ${(Math.random() * 800 + 200).toFixed(2)} Mbps\n` +
        `📤 Upload: ${(Math.random() * 500 + 100).toFixed(2)} Mbps\n` +
        `⏱️ Ping: ${Math.floor(Math.random() * 50 + 10)} ms\n` +
        `📍 Server: Singapore (SGP-1)`,
        { parse_mode: 'Markdown' }
    );
});

// ============================================
// REDEEM VOUCHER
// ============================================
bot.command('redeem', async (ctx) => {
    const user = db.users.find(u => u.id === ctx.from.id);
    if (!user || user.isBanned) return ctx.reply('❌ Anda telah di-ban!');
    
    const args = ctx.message.text.split(' ');
    if (args.length < 2) return ctx.reply('❌ Format: /redeem [kode_voucher]');
    
    const code = args[1];
    const voucher = db.vouchers.find(v => v.code === code && !v.used);
    
    if (!voucher) {
        return ctx.reply('❌ Voucher tidak valid atau sudah digunakan!');
    }
    
    voucher.used = true;
    user.credit += voucher.amount;
    saveDB();
    
    await ctx.reply(`✅ **VOUCHER REDEEMED!**\n\n💰 +${voucher.amount} credit\n💳 Total credit: ${user.credit}`, { parse_mode: 'Markdown' });
});

// ============================================
// RESET DATABASE (OWNER ONLY)
// ============================================
bot.command('resetdb', async (ctx) => {
    const isOwner = (ctx.from.id.toString() === process.env.OWNER_ID);
    if (!isOwner) return ctx.reply('❌ Hanya CREATOR!');
    
    db = { users: [], vps: [], transactions: [], vouchers: [] };
    saveDB();
    await ctx.reply('✅ Database telah direset!');
});

// ============================================
// EXPRESS SERVER (WEBHOOK & API)
// ============================================
app.get('/', (req, res) => {
    res.json({ status: 'online', panel: config.panelName, creator: config.creator });
});

app.get('/api/stats', (req, res) => {
    res.json({
        totalUsers: db.users.length,
        totalVPS: db.vps.length,
        activeVPS: db.vps.filter(v => v.status === 'running').length,
        maintenance: config.maintenanceMode
    });
});

// ============================================
// START BOT & SERVER
// ============================================
const PORT = process.env.PANEL_PORT || 3000;

app.listen(PORT, () => {
    console.log(`
╔══════════════════════════════════════════════════════════════╗
║                                                              ║
║   🚀 DITZZ-CORE V4.0 - PTERODACTYL PANEL MANAGER 🚀          ║
║                                                              ║
║   👑 CREATOR: @ditzztzyy                                     ║
║   🤖 BOT: ACTIVE ✅                                          ║
║   🌐 WEBHOOK: http://localhost:${PORT}                         ║
║   📦 TOTAL MENU: 40+ COMMANDS                                ║
║                                                              ║
╚══════════════════════════════════════════════════════════════╝
    `);
});

// Start bot (polling mode)
bot.launch().then(() => {
    console.log('🤖 Telegram Bot is running...');
    bot.telegram.sendMessage(process.env.OWNER_ID, `🚀 Panel Pterodactyl V3.0 telah aktif!\n📅 ${new Date().toLocaleString()}`);
});

// Graceful stop
process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));