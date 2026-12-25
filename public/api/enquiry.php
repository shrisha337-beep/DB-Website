<?php
// Diametric Builds — consultation form endpoint.
// Saves every enquiry on the server first, then emails the team.
// Later the FMS connection is added in send_to_fms() below.

// ---- Settings -------------------------------------------------------------
// Same recipients the old WordPress form used.
$RECIPIENTS = ['support@diametricstudio.com', 'aakashmamgain6@gmail.com'];
$FROM       = 'Diametric Builds Website <noreply@diametricbuilds.com>';
$SUBJECT    = 'New consultation request — diametricbuilds.com';

date_default_timezone_set('Asia/Kolkata');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

function reply($code, $data) { http_response_code($code); echo json_encode($data); exit; }

if ($_SERVER['REQUEST_METHOD'] !== 'POST') reply(405, ['ok' => false, 'error' => 'method']);

// Only accept posts coming from our own site.
$origin = $_SERVER['HTTP_ORIGIN'] ?? ($_SERVER['HTTP_REFERER'] ?? '');
if ($origin !== '' && !preg_match('~^https?://(www\.)?diametricbuilds\.com(/|$)|^https?://(localhost|127\.0\.0\.1)(:\d+)?(/|$)~i', $origin)) {
  reply(403, ['ok' => false, 'error' => 'origin']);
}

function field($k, $max) {
  $v = trim((string)($_POST[$k] ?? ''));
  $v = preg_replace('/[\x00-\x1F\x7F]+/u', ' ', $v);   // no control characters / header injection
  return mb_substr($v, 0, $max, 'UTF-8');
}

// Spam traps: a hidden field people never fill, and a too-fast submit.
if (field('website', 200) !== '') reply(200, ['ok' => true]);
$started = (int)($_POST['started'] ?? 0);
if ($started > 0 && (time() * 1000 - $started) < 2500) reply(200, ['ok' => true]);

$lead = [
  'received' => date('Y-m-d H:i:s'),
  'name'     => field('name', 120),
  'phone'    => field('phone', 40),
  'email'    => field('email', 160),
  'plot'     => field('plot', 200),
  'message'  => field('message', 3000),
  'page'     => field('page', 200),
  'ip'       => $_SERVER['REMOTE_ADDR'] ?? '',
];

if ($lead['name'] === '' || $lead['phone'] === '') reply(422, ['ok' => false, 'error' => 'missing']);
if (!preg_match('/^[0-9 +().-]{7,20}$/', $lead['phone'])) reply(422, ['ok' => false, 'error' => 'phone']);
if ($lead['email'] !== '' && !filter_var($lead['email'], FILTER_VALIDATE_EMAIL)) $lead['email'] = '';

// ---- 1. Save (outside public_html when possible, so it is never downloadable) --
$dir = dirname(__DIR__, 2) . '/leads';
if (!is_dir($dir) && !@mkdir($dir, 0750, true)) { $dir = __DIR__ . '/data'; @mkdir($dir, 0750, true); }
if (!file_exists($dir . '/.htaccess')) @file_put_contents($dir . '/.htaccess', "Require all denied\nDeny from all\n");

// Simple flood limit: 5 enquiries per IP per hour.
$rate = $dir . '/.rate.json';
$hits = json_decode((string)@file_get_contents($rate), true) ?: [];
$now = time();
foreach ($hits as $ip => $times) { $hits[$ip] = array_values(array_filter($times, fn($t) => $t > $now - 3600)); if (!$hits[$ip]) unset($hits[$ip]); }
if (count($hits[$lead['ip']] ?? []) >= 5) reply(429, ['ok' => false, 'error' => 'rate']);
$hits[$lead['ip']][] = $now;
@file_put_contents($rate, json_encode($hits), LOCK_EX);

$csv = $dir . '/enquiries.csv';
$new = !file_exists($csv);
$fh = @fopen($csv, 'a');
$saved = false;
if ($fh && flock($fh, LOCK_EX)) {
  if ($new) fputcsv($fh, array_keys($lead));
  // Guard against spreadsheet formula injection.
  fputcsv($fh, array_map(fn($v) => preg_match('/^[=@]|^[+\-](?![0-9 ().-]+$)/', $v) ? "'" . $v : $v, array_values($lead)));
  fflush($fh); flock($fh, LOCK_UN); fclose($fh);
  $saved = true;
}

// ---- 2. Email the team ----------------------------------------------------
$lines = [
  'A new consultation request came in from the website.', '',
  'Name:      ' . $lead['name'],
  'Phone:     ' . $lead['phone'],
  'Email:     ' . ($lead['email'] ?: '—'),
  'Location:  ' . ($lead['plot'] ?: '—'),
  'Message:   ' . ($lead['message'] ?: '—'),
  'Page:      ' . ($lead['page'] ?: '—'),
  'Received:  ' . $lead['received'] . ' (IST)',
];
$headers = [
  'From: ' . $FROM,
  'Content-Type: text/plain; charset=UTF-8',
  'X-Mailer: DiametricBuilds-Site',
];
if ($lead['email'] !== '') $headers[] = 'Reply-To: ' . $lead['email'];
$mailed = @mail(implode(',', $RECIPIENTS), '=?UTF-8?B?' . base64_encode($SUBJECT) . '?=', implode("\r\n", $lines), implode("\r\n", $headers), '-fnoreply@diametricbuilds.com');

// ---- 3. FMS (added once the system is confirmed) -------------------------
function send_to_fms($lead) { return null; }
send_to_fms($lead);

if (!$saved && !$mailed) reply(500, ['ok' => false, 'error' => 'store']);
reply(200, ['ok' => true]);
