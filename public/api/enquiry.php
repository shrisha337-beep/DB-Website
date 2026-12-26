<?php
// Diametric Builds — consultation form endpoint.
// Saves every enquiry on the server first, then emails the team.
// Also adds it to the "Enquiry to hot leads" sheet through its Google Form (send_to_sheet() below).

// ---- Settings -------------------------------------------------------------
// Where new enquiries are emailed.
$RECIPIENTS = ['support@diametricbuilds.com'];
$FROM       = 'Diametric Builds Website <noreply@diametricbuilds.com>';
$SUBJECT    = 'New consultation request — diametricbuilds.com';

// Google Form behind the "Enquiry to hot leads" sheet. If a question is deleted or replaced
// in that form, its number below has to be updated too.
$SHEET_FORM = 'https://docs.google.com/forms/d/e/1FAIpQLScMb1RsMNZySHAWQG-a7_j5RXHvDReG6Tu--u86ikWJPtKPMg/formResponse';
$SHEET_NOTE = 'Website enquiry, not called yet.';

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
if (isset($_POST['elapsed']) && (int)$_POST['elapsed'] < 1500) reply(200, ['ok' => true]);

$lead = [
  'received' => date('Y-m-d H:i:s'),
  'name'     => field('name', 120),
  'phone'    => field('phone', 40),
  'email'    => field('email', 160),
  'plot'     => field('plot', 200),
  'message'  => field('message', 3000),
  'page'     => field('page', 200),
  'ip'       => $_SERVER['REMOTE_ADDR'] ?? '',
  'size'     => field('size', 60),
  'start_by' => field('start_by', 10),
];
// Keep the start date only when it is a real one.
if (!preg_match('/^(\d{4})-(\d{2})-(\d{2})$/', $lead['start_by'], $d) || !checkdate((int)$d[2], (int)$d[3], (int)$d[1])) $lead['start_by'] = '';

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
// Older file without the size and start-by columns: complete its heading row, keep every enquiry.
if (!$new && ($old = @file_get_contents($csv)) !== false) {
  $oldHead = "received,name,phone,email,plot,message,page,ip\n";
  if (strncmp($old, $oldHead, strlen($oldHead)) === 0) {
    @copy($csv, $dir . '/enquiries-before-new-columns.csv');
    @file_put_contents($csv, rtrim($oldHead) . ",size,start_by\n" . substr($old, strlen($oldHead)), LOCK_EX);
  }
}
$fh = @fopen($csv, 'a');
$saved = false;
if ($fh && flock($fh, LOCK_EX)) {
  if ($new) fputcsv($fh, array_keys($lead));
  // Guard against spreadsheet formula injection.
  fputcsv($fh, array_map(fn($v) => preg_match('/^[=@]|^[+\-](?![0-9 ().-]+$)/', $v) ? "'" . $v : $v, array_values($lead)));
  fflush($fh); flock($fh, LOCK_UN); fclose($fh);
  $saved = true;
}

// ---- 2. Add to the hot leads sheet ---------------------------------------
function send_to_sheet($lead, $form, $note) {
  if (!function_exists('curl_init')) return 'curl missing';
  $safe = fn($v) => preg_match('/^[=@+\-]/', $v) ? "'" . $v : $v;   // never let a cell act as a formula
  $data = [
    'entry.467764843'  => $safe($lead['name']),                        // Client Name
    'entry.649588272'  => $safe($lead['plot'] ?: 'Not given'),         // Site Location
    'entry.2033445833' => $safe($lead['size']),                        // Project size (in guz)
    'entry.458428091'  => preg_replace('/\D+/', '', $lead['phone']),   // Contact number, digits only like the rest of the sheet
    'entry.1247881458' => trim($note . ' ' . $lead['message']),        // Any specific requirements
  ];
  if ($lead['start_by'] !== '') {                                      // Start By
    [$y, $m, $d] = explode('-', $lead['start_by']);
    $data += ['entry.1715818565_year' => $y, 'entry.1715818565_month' => (int)$m, 'entry.1715818565_day' => (int)$d];
  }
  $ch = curl_init($form);
  curl_setopt_array($ch, [
    CURLOPT_POST => true, CURLOPT_POSTFIELDS => http_build_query($data), CURLOPT_RETURNTRANSFER => true,
    CURLOPT_FOLLOWLOCATION => true, CURLOPT_MAXREDIRS => 3, CURLOPT_CONNECTTIMEOUT => 5, CURLOPT_TIMEOUT => 10,
  ]);
  $body = (string)curl_exec($ch);
  $code = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
  $host = (string)parse_url((string)curl_getinfo($ch, CURLINFO_EFFECTIVE_URL), PHP_URL_HOST);
  $err = curl_error($ch);
  if ($code !== 200) return "http $code $err";
  if ($host === 'accounts.google.com') return 'the Google Form now asks for a sign-in';
  if (strpos($body, 'name="fbzx"') !== false) return 'the Google Form did not accept it';   // form shown again = not recorded
  return '';
}
$sheetError = send_to_sheet($lead, $SHEET_FORM, $SHEET_NOTE);
if ($sheetError !== '') @file_put_contents($dir . '/sheet-errors.log', $lead['received'] . ' ' . $sheetError . "\n", FILE_APPEND | LOCK_EX);

// ---- 3. Email the team ----------------------------------------------------
$lines = [
  'A new consultation request came in from the website.', '',
  'Name:      ' . $lead['name'],
  'Phone:     ' . $lead['phone'],
  'Email:     ' . ($lead['email'] ?: '—'),
  'Location:  ' . ($lead['plot'] ?: '—'),
  'Size (guz): ' . ($lead['size'] ?: '—'),
  'Start by:  ' . ($lead['start_by'] ? date('d/m/Y', strtotime($lead['start_by'])) : '—'),
  'Message:   ' . ($lead['message'] ?: '—'),
  'Page:      ' . ($lead['page'] ?: '—'),
  'Received:  ' . $lead['received'] . ' (IST)', '',
  $sheetError === '' ? 'Added to the "Enquiry to hot leads" sheet.' : 'NOT added to the "Enquiry to hot leads" sheet, please add it by hand. Reason: ' . $sheetError,
];
$headers = [
  'From: ' . $FROM,
  'Content-Type: text/plain; charset=UTF-8',
  'X-Mailer: DiametricBuilds-Site',
];
if ($lead['email'] !== '') $headers[] = 'Reply-To: ' . $lead['email'];
$mailed = @mail(implode(',', $RECIPIENTS), '=?UTF-8?B?' . base64_encode($SUBJECT) . '?=', implode("\r\n", $lines), implode("\r\n", $headers), '-fnoreply@diametricbuilds.com');

if (!$saved && !$mailed) reply(500, ['ok' => false, 'error' => 'store']);
reply(200, ['ok' => true]);
