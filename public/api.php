<?php
declare(strict_types=1);

header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');

$dataDir = __DIR__ . '/_data';
$uploadsDir = $dataDir . '/uploads';
$inquiriesFile = $dataDir . '/inquiries.json';
$reviewsFile = $dataDir . '/reviews.json';
$servicesFile = $dataDir . '/services.json';
$settingsFile = $dataDir . '/settings.json';
$socialsFile = $dataDir . '/socials.json';
$adminFile = $dataDir . '/admin.json';

if (!is_dir($dataDir)) {
    @mkdir($dataDir, 0755, true);
}
if (!is_dir($uploadsDir)) {
    @mkdir($uploadsDir, 0755, true);
}

$defaultServices = [
    ['id' => 'srv-research-guidance', 'category' => 'research', 'name' => 'Research Guidance', 'icon' => '◎', 'description' => 'Refine your research question, strengthen your methodology and build a clear direction for your study.'],
    ['id' => 'srv-data-analysis', 'category' => 'data', 'name' => 'Data Analysis', 'icon' => '▥', 'description' => 'Turn raw data into meaningful findings with statistical methods and clear visual reporting.'],
    ['id' => 'srv-academic-editing', 'category' => 'writing', 'name' => 'Academic Editing', 'icon' => '▤', 'description' => 'Improve clarity, flow, referencing and presentation while preserving your ideas and voice.'],
    ['id' => 'srv-proposal-support', 'category' => 'research', 'name' => 'Research Proposal Support', 'icon' => '◇', 'description' => 'Develop a focused structure, identify your research gap and clarify your proposed approach.'],
    ['id' => 'srv-cv-sop', 'category' => 'writing', 'name' => 'CV & SOP Review', 'icon' => '✧', 'description' => 'Communicate your experience, purpose and ambitions with a polished professional narrative.'],
    ['id' => 'srv-presentation', 'category' => 'writing', 'name' => 'Presentation Design', 'icon' => '▣', 'description' => 'Shape complex ideas into compelling, well-structured slides for academic and professional audiences.'],
];

$defaultSettings = [
    'whatsapp' => '923171872595',
    'phone' => '+92 317 1872595',
    'email' => 'zenithdataworks@gmail.com',
    'chatTitle' => 'Clarity Guide',
    'chatSubtitle' => 'Services & project support',
    'chatGreeting' => 'Hello! I can help you explore research guidance, data analysis, editing and presentations. What are you working on?',
    'bannerText' => 'CLARITY RESEARCH HUB — Research guidance · Data analysis · Academic communication',
    'seoTitle' => 'Clarity Research Hub | Research Guidance, SPSS Data Analysis & Academic Editing',
    'seoDescription' => 'Get expert research guidance, SPSS, Stata, Python, EViews & R Studio data analysis, thesis editing, research proposal support, and presentation design.',
    'seoKeywords' => 'research guidance, thesis support, dissertation help, SPSS data analysis, Stata analysis, Python data analysis, EViews analysis, R Studio analysis, academic editing, research proposal support',
    'gaMeasurementId' => '',
];

$defaultReviews = [
    ['id' => 'rev-1', 'name' => 'Ayesha Khan', 'service' => 'Data analysis', 'rating' => 5, 'text' => 'My MPhil survey dataset in SPSS was completely messy. Clarity Research Hub cleaned the variables, ran the regression and mediation tests, and explained every output table clearly so I could defend my thesis with confidence.', 'time' => (time() - 86400 * 14) * 1000, 'source' => 'server'],
    ['id' => 'rev-2', 'name' => 'Daniel Okafor', 'service' => 'Research guidance', 'rating' => 5, 'text' => 'I was stuck narrowing down my dissertation topic and methodology. Their structured feedback helped me define a clear research gap and a realistic study plan in just two sessions.', 'time' => (time() - 86400 * 10) * 1000, 'source' => 'server'],
    ['id' => 'rev-3', 'name' => 'Sana Tariq', 'service' => 'Academic editing', 'rating' => 5, 'text' => 'Excellent editing on my final thesis chapters. They improved flow, academic tone, and APA 7th referencing while keeping my original voice intact.', 'time' => (time() - 86400 * 6) * 1000, 'source' => 'server'],
    ['id' => 'rev-4', 'name' => 'Hamza Siddiqui', 'service' => 'Data analysis', 'rating' => 5, 'text' => 'Needed panel data analysis in EViews for my economics paper. The diagnostic tests, stationary checks, and interpretation notes were super clear and delivered ahead of my deadline.', 'time' => (time() - 86400 * 4) * 1000, 'source' => 'server'],
    ['id' => 'rev-5', 'name' => 'Maria Fernandes', 'service' => 'Presentation design', 'rating' => 5, 'text' => 'Turned my 40-page research report into a sharp 14-slide viva defense deck with clean charts and clear speaker flow.', 'time' => (time() - 86400 * 2) * 1000, 'source' => 'server'],
    ['id' => 'rev-6', 'name' => 'Usman Raza', 'service' => 'Research guidance', 'rating' => 4, 'text' => 'Very helpful proposal review and literature matrix guidance. Quick communication on WhatsApp whenever I had a question.', 'time' => (time() - 86400) * 1000, 'source' => 'server'],
];

$defaultSocials = [
    ['id' => 'soc-fb', 'platform' => 'facebook', 'label' => 'Facebook', 'url' => 'https://facebook.com'],
    ['id' => 'soc-ig', 'platform' => 'instagram', 'label' => 'Instagram', 'url' => 'https://instagram.com'],
    ['id' => 'soc-fv', 'platform' => 'fiverr', 'label' => 'Fiverr', 'url' => 'https://fiverr.com'],
    ['id' => 'soc-fl', 'platform' => 'freelancer', 'label' => 'Freelancer', 'url' => 'https://freelancer.com'],
    ['id' => 'soc-li', 'platform' => 'linkedin', 'label' => 'LinkedIn', 'url' => 'https://linkedin.com'],
    ['id' => 'soc-yt', 'platform' => 'youtube', 'label' => 'YouTube', 'url' => 'https://youtube.com'],
];

function sendJson(int $status, array $payload): void {
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function readJsonFile(string $path, $fallback) {
    if (!file_exists($path)) {
        file_put_contents($path, json_encode($fallback, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE) . "\n");
        return $fallback;
    }
    $raw = @file_get_contents($path);
    $data = json_decode((string)$raw, true);
    return is_array($data) ? $data : $fallback;
}

function writeJsonFile(string $path, $data): void {
    file_put_contents($path, json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE) . "\n");
}

function readBody(): array {
    $raw = file_get_contents('php://input');
    if ($raw === false || $raw === '') {
        return [];
    }
    $data = json_decode($raw, true);
    if (!is_array($data)) {
        sendJson(400, ['ok' => false, 'error' => 'Invalid JSON body']);
    }
    return $data;
}

function cleanText($value, int $maxLen): string {
    if (!is_string($value)) {
        return '';
    }
    return mb_substr(trim($value), 0, $maxLen);
}

function startAdminSession(): void {
    if (session_status() === PHP_SESSION_NONE) {
        $isHttps = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');
        session_set_cookie_params([
            'lifetime' => 43200,
            'path' => '/',
            'httponly' => true,
            'samesite' => 'Lax',
            'secure' => $isHttps,
        ]);
        session_start();
    }
}

function ensureAdminRecord(string $adminFile): array {
    if (file_exists($adminFile)) {
        $data = json_decode((string)@file_get_contents($adminFile), true);
        if (is_array($data) && isset($data['hash'])) {
            return $data;
        }
    }
    $record = ['hash' => password_hash('admin123', PASSWORD_DEFAULT), 'updatedAt' => gmdate('c')];
    writeJsonFile($adminFile, $record);
    return $record;
}

function isAuthenticated(): bool {
    startAdminSession();
    return !empty($_SESSION['crh_admin']);
}

function requireAuth(): void {
    if (!isAuthenticated()) {
        sendJson(401, ['ok' => false, 'error' => 'Unauthorized']);
    }
}

$route = trim((string)($_GET['route'] ?? ''), '/');
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($route === 'health' && $method === 'GET') {
    sendJson(200, ['ok' => true, 'status' => 'running', 'runtime' => 'php']);
}

if ($route === 'auth/status' && $method === 'GET') {
    sendJson(200, ['ok' => true, 'authenticated' => isAuthenticated()]);
}

if ($route === 'auth/login' && $method === 'POST') {
    $body = readBody();
    $password = (string)($body['password'] ?? '');
    $admin = ensureAdminRecord($adminFile);
    if (!password_verify($password, $admin['hash'])) {
        sendJson(401, ['ok' => false, 'error' => 'Incorrect admin password.']);
    }
    startAdminSession();
    $_SESSION['crh_admin'] = true;
    sendJson(200, ['ok' => true]);
}

if ($route === 'auth/logout' && $method === 'POST') {
    startAdminSession();
    $_SESSION = [];
    session_destroy();
    sendJson(200, ['ok' => true]);
}

if ($route === 'auth/password' && $method === 'POST') {
    requireAuth();
    $body = readBody();
    $current = (string)($body['currentPassword'] ?? '');
    $next = (string)($body['newPassword'] ?? '');
    $admin = ensureAdminRecord($adminFile);
    if (!password_verify($current, $admin['hash'])) {
        sendJson(400, ['ok' => false, 'error' => 'Current password is incorrect.']);
    }
    if (strlen($next) < 6) {
        sendJson(400, ['ok' => false, 'error' => 'New password must be at least 6 characters.']);
    }
    writeJsonFile($adminFile, ['hash' => password_hash($next, PASSWORD_DEFAULT), 'updatedAt' => gmdate('c')]);
    sendJson(200, ['ok' => true]);
}

if ($route === 'settings') {
    if ($method === 'GET') {
        $settings = array_merge($defaultSettings, readJsonFile($settingsFile, $defaultSettings));
        sendJson(200, ['ok' => true, 'settings' => $settings]);
    }
    if ($method === 'PUT') {
        requireAuth();
        $body = readBody();
        $current = array_merge($defaultSettings, readJsonFile($settingsFile, $defaultSettings));
        $waDigits = preg_replace('/[^\d]/', '', cleanText($body['whatsapp'] ?? '', 24));
        $updated = [
            'whatsapp' => $waDigits ?: $current['whatsapp'],
            'phone' => cleanText($body['phone'] ?? '', 40) ?: $current['phone'],
            'email' => cleanText($body['email'] ?? '', 160) ?: $current['email'],
            'chatTitle' => cleanText($body['chatTitle'] ?? '', 60) ?: $current['chatTitle'],
            'chatSubtitle' => cleanText($body['chatSubtitle'] ?? '', 100) ?: $current['chatSubtitle'],
            'chatGreeting' => cleanText($body['chatGreeting'] ?? '', 400) ?: $current['chatGreeting'],
            'bannerText' => cleanText($body['bannerText'] ?? '', 180) ?: ($current['bannerText'] ?? $defaultSettings['bannerText']),
            'seoTitle' => cleanText($body['seoTitle'] ?? '', 120) ?: ($current['seoTitle'] ?? $defaultSettings['seoTitle']),
            'seoDescription' => cleanText($body['seoDescription'] ?? '', 320) ?: ($current['seoDescription'] ?? $defaultSettings['seoDescription']),
            'seoKeywords' => cleanText($body['seoKeywords'] ?? '', 400) ?: ($current['seoKeywords'] ?? $defaultSettings['seoKeywords']),
            'gaMeasurementId' => array_key_exists('gaMeasurementId', $body) ? cleanText($body['gaMeasurementId'], 30) : ($current['gaMeasurementId'] ?? ''),
        ];
        writeJsonFile($settingsFile, $updated);
        $indexFile = __DIR__ . '/index.html';
        if (is_file($indexFile)) {
            $html = @file_get_contents($indexFile);
            if (is_string($html) && $html !== '') {
                $safeTitle = htmlspecialchars($updated['seoTitle'], ENT_QUOTES | ENT_HTML5, 'UTF-8');
                $safeDesc = htmlspecialchars($updated['seoDescription'], ENT_QUOTES | ENT_HTML5, 'UTF-8');
                $html = preg_replace('/<title>.*?<\/title>/is', '<title>' . $safeTitle . '</title>', $html, 1);
                $html = preg_replace('/<meta name="description" content="[^"]*">/i', '<meta name="description" content="' . $safeDesc . '">', $html, 1);
                @file_put_contents($indexFile, $html);
            }
        }
        sendJson(200, ['ok' => true, 'settings' => $updated]);
    }
    sendJson(405, ['ok' => false, 'error' => 'Method not allowed']);
}

if ($route === 'services') {
    if ($method === 'GET') {
        $list = readJsonFile($servicesFile, $defaultServices);
        sendJson(200, ['ok' => true, 'services' => $list]);
    }
    if ($method === 'POST') {
        requireAuth();
        $body = readBody();
        $name = cleanText($body['name'] ?? '', 80);
        $category = cleanText($body['category'] ?? '', 30);
        $description = cleanText($body['description'] ?? '', 400);
        $icon = cleanText($body['icon'] ?? '✧', 8) ?: '✧';
        if (!$name || !in_array($category, ['research', 'data', 'writing'], true) || !$description) {
            sendJson(400, ['ok' => false, 'error' => 'Name, valid category, and description are required.']);
        }
        $list = readJsonFile($servicesFile, $defaultServices);
        $service = ['id' => 'srv-' . bin2hex(random_bytes(4)), 'category' => $category, 'name' => $name, 'icon' => $icon, 'description' => $description];
        $list[] = $service;
        writeJsonFile($servicesFile, $list);
        sendJson(201, ['ok' => true, 'service' => $service]);
    }
    sendJson(405, ['ok' => false, 'error' => 'Method not allowed']);
}

if (str_starts_with($route, 'services/')) {
    requireAuth();
    $id = substr($route, strlen('services/'));
    $list = readJsonFile($servicesFile, $defaultServices);
    $idx = -1;
    foreach ($list as $i => $s) {
        if (($s['id'] ?? '') === $id) { $idx = $i; break; }
    }
    if ($idx === -1) {
        sendJson(404, ['ok' => false, 'error' => 'Service not found']);
    }
    if ($method === 'PUT') {
        $body = readBody();
        $list[$idx]['name'] = cleanText($body['name'] ?? '', 80) ?: $list[$idx]['name'];
        $cat = cleanText($body['category'] ?? '', 30);
        if (in_array($cat, ['research', 'data', 'writing'], true)) {
            $list[$idx]['category'] = $cat;
        }
        $list[$idx]['description'] = cleanText($body['description'] ?? '', 400) ?: $list[$idx]['description'];
        writeJsonFile($servicesFile, $list);
        sendJson(200, ['ok' => true, 'service' => $list[$idx]]);
    }
    if ($method === 'DELETE') {
        $next = array_values(array_filter($list, fn($s) => ($s['id'] ?? '') !== $id));
        writeJsonFile($servicesFile, $next);
        sendJson(200, ['ok' => true, 'deleted' => true]);
    }
    sendJson(405, ['ok' => false, 'error' => 'Method not allowed']);
}

if ($route === 'inquiries') {
    if ($method === 'GET') {
        requireAuth();
        $list = readJsonFile($inquiriesFile, []);
        sendJson(200, ['ok' => true, 'count' => count($list), 'inquiries' => $list]);
    }
    if ($method === 'POST') {
        $body = readBody();
        $name = cleanText($body['name'] ?? '', 100);
        $email = cleanText($body['email'] ?? '', 160);
        $service = cleanText($body['service'] ?? '', 100);
        $deadline = cleanText($body['deadline'] ?? '', 40);
        $details = cleanText($body['details'] ?? '', 3000);
        if (!$name || !$email || !filter_var($email, FILTER_VALIDATE_EMAIL) || !$service || !$deadline || !$details) {
            sendJson(400, ['ok' => false, 'error' => 'Please fill in all required fields with a valid email.']);
        }
        $id = strtoupper(bin2hex(random_bytes(4)));
        $attachment = null;
        if (!empty($body['attachment']) && is_array($body['attachment']) && !empty($body['attachment']['dataBase64'])) {
            $orig = cleanText($body['attachment']['name'] ?? 'document', 120) ?: 'document';
            $safe = preg_replace('/[^a-zA-Z0-9._-]/', '_', $orig);
            $bin = base64_decode((string)$body['attachment']['dataBase64'], true);
            if ($bin !== false && strlen($bin) > 0 && strlen($bin) <= 5 * 1024 * 1024) {
                $stored = $id . '-' . $safe;
                file_put_contents($uploadsDir . '/' . $stored, $bin);
                $attachment = [
                    'storedName' => $stored,
                    'originalName' => $orig,
                    'mime' => cleanText($body['attachment']['type'] ?? '', 100) ?: 'application/octet-stream',
                    'size' => strlen($bin),
                ];
            }
        }
        $inquiry = [
            'id' => $id,
            'name' => $name,
            'email' => $email,
            'service' => $service,
            'deadline' => $deadline,
            'details' => $details,
            'attachment' => $attachment,
            'status' => 'new',
            'createdAt' => gmdate('c'),
        ];
        $list = readJsonFile($inquiriesFile, []);
        array_unshift($list, $inquiry);
        writeJsonFile($inquiriesFile, array_slice($list, 0, 500));
        sendJson(201, ['ok' => true, 'inquiry' => $inquiry]);
    }
    sendJson(405, ['ok' => false, 'error' => 'Method not allowed']);
}

if (str_starts_with($route, 'inquiries/')) {
    requireAuth();
    $rest = substr($route, strlen('inquiries/'));
    if (str_ends_with($rest, '/attachment') && $method === 'GET') {
        $id = substr($rest, 0, -strlen('/attachment'));
        $list = readJsonFile($inquiriesFile, []);
        foreach ($list as $item) {
            if (($item['id'] ?? '') === $id && !empty($item['attachment']['storedName'])) {
                $file = $uploadsDir . '/' . basename((string)$item['attachment']['storedName']);
                if (!is_file($file)) {
                    sendJson(404, ['ok' => false, 'error' => 'File not found']);
                }
                $origName = str_replace('"', '', (string)($item['attachment']['originalName'] ?? 'document'));
                header('Content-Type: ' . ($item['attachment']['mime'] ?? 'application/octet-stream'));
                header('Content-Disposition: attachment; filename="' . $origName . '"');
                readfile($file);
                exit;
            }
        }
        sendJson(404, ['ok' => false, 'error' => 'Attachment not found']);
    }
    $id = $rest;
    $list = readJsonFile($inquiriesFile, []);
    $idx = -1;
    foreach ($list as $i => $item) {
        if (($item['id'] ?? '') === $id) { $idx = $i; break; }
    }
    if ($idx === -1) {
        sendJson(404, ['ok' => false, 'error' => 'Inquiry not found']);
    }
    if ($method === 'PATCH') {
        $body = readBody();
        $st = (string)($body['status'] ?? '');
        if (in_array($st, ['new', 'in-progress', 'completed', 'cancelled'], true)) {
            $list[$idx]['status'] = $st;
        }
        if (array_key_exists('note', $body)) {
            $list[$idx]['note'] = cleanText($body['note'], 500);
        }
        writeJsonFile($inquiriesFile, $list);
        sendJson(200, ['ok' => true, 'inquiry' => $list[$idx]]);
    }
    if ($method === 'DELETE') {
        $next = array_values(array_filter($list, fn($x) => ($x['id'] ?? '') !== $id));
        writeJsonFile($inquiriesFile, $next);
        sendJson(200, ['ok' => true, 'deleted' => true]);
    }
    sendJson(405, ['ok' => false, 'error' => 'Method not allowed']);
}

if ($route === 'reviews') {
    if ($method === 'GET') {
        $list = readJsonFile($reviewsFile, $defaultReviews);
        if (empty($list)) {
            $list = $defaultReviews;
            writeJsonFile($reviewsFile, $list);
        }
        sendJson(200, ['ok' => true, 'reviews' => $list]);
    }
    if ($method === 'POST') {
        $body = readBody();
        $name = cleanText($body['name'] ?? '', 100);
        $service = cleanText($body['service'] ?? '', 100);
        $rating = (int)($body['rating'] ?? 0);
        $text = cleanText($body['text'] ?? '', 2000);
        if (!$name || !$service || $rating < 1 || $rating > 5 || !$text) {
            sendJson(400, ['ok' => false, 'error' => 'Please provide name, service, rating (1-5) and feedback.']);
        }
        $review = [
            'id' => bin2hex(random_bytes(8)),
            'name' => $name,
            'service' => $service,
            'rating' => $rating,
            'text' => $text,
            'time' => time() * 1000,
            'source' => 'server',
        ];
        $list = readJsonFile($reviewsFile, $defaultReviews);
        array_unshift($list, $review);
        writeJsonFile($reviewsFile, array_slice($list, 0, 200));
        sendJson(201, ['ok' => true, 'review' => $review]);
    }
    sendJson(405, ['ok' => false, 'error' => 'Method not allowed']);
}

if (str_starts_with($route, 'reviews/') && $method === 'DELETE') {
    requireAuth();
    $id = substr($route, strlen('reviews/'));
    $list = readJsonFile($reviewsFile, $defaultReviews);
    $next = array_values(array_filter($list, fn($x) => ($x['id'] ?? '') !== $id));
    writeJsonFile($reviewsFile, $next);
    sendJson(200, ['ok' => true, 'deleted' => count($next) < count($list)]);
}

if ($route === 'socials') {
    if ($method === 'GET') {
        $list = readJsonFile($socialsFile, $defaultSocials);
        if (empty($list)) {
            $list = $defaultSocials;
            writeJsonFile($socialsFile, $list);
        }
        sendJson(200, ['ok' => true, 'socials' => $list]);
    }
    if ($method === 'POST') {
        requireAuth();
        $body = readBody();
        $platform = strtolower(cleanText($body['platform'] ?? '', 30));
        $label = cleanText($body['label'] ?? '', 40) ?: $platform;
        $url = cleanText($body['url'] ?? '', 300);
        if (!$platform || !$url || !preg_match('/^https?:\/\//i', $url)) {
            sendJson(400, ['ok' => false, 'error' => 'Platform and a valid http/https URL are required.']);
        }
        $list = readJsonFile($socialsFile, $defaultSocials);
        $item = ['id' => 'soc-' . bin2hex(random_bytes(4)), 'platform' => $platform, 'label' => $label, 'url' => $url];
        $list[] = $item;
        writeJsonFile($socialsFile, $list);
        sendJson(201, ['ok' => true, 'social' => $item]);
    }
    sendJson(405, ['ok' => false, 'error' => 'Method not allowed']);
}

if (str_starts_with($route, 'socials/') && $method === 'DELETE') {
    requireAuth();
    $id = substr($route, strlen('socials/'));
    $list = readJsonFile($socialsFile, $defaultSocials);
    $next = array_values(array_filter($list, fn($x) => ($x['id'] ?? '') !== $id));
    writeJsonFile($socialsFile, $next);
    sendJson(200, ['ok' => true, 'deleted' => count($next) < count($list)]);
}

sendJson(404, ['ok' => false, 'error' => 'Endpoint not found']);
