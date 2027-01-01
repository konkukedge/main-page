/**
 * 회원 조회용 Apps Script. "EDGE 통합 연명부" 시트에 붙여 넣어 웹 앱으로 배포한다.
 * 사이트 서버만 호출하며, 이름·학과·연락처는 절대 돌려주지 않는다.
 *
 * 설치
 *  1. 시트에서 확장 프로그램 > Apps Script 를 열고 이 파일 내용을 붙여 넣는다.
 *  2. 프로젝트 설정 > 스크립트 속성에 MEMBERSHIP_SECRET 을 추가한다. (길고 무작위인 값)
 *  3. 배포 > 새 배포 > 웹 앱: 실행 계정 "나", 액세스 권한 "모든 사용자" 로 배포한다.
 *  4. Vercel 환경 변수에 등록하고 사이트를 다시 배포한다.
 *       MEMBERSHIP_SCRIPT_URL = 웹 앱 URL (/exec 로 끝남)
 *       MEMBERSHIP_SECRET     = 2번과 같은 값
 *
 * 코드를 고친 뒤에는 배포 > 배포 관리 > 수정 > 새 버전으로 배포해야 반영된다. (URL 유지)
 */
var SHEET_NAME = "전체 명부";
var ID_HEADER = "학번";
var STATUS_HEADER = "정회원여부"; // 머리글의 공백·줄바꿈은 무시하고 비교한다
var STATUSES = { "정회원": "full", "준회원": "associate" };

function doPost(e) {
  try {
    var secret = PropertiesService.getScriptProperties().getProperty("MEMBERSHIP_SECRET");
    var body = JSON.parse(e.postData.contents);
    if (!secret || body.secret !== secret) return json_({ error: "unauthorized" });
    if (!/^\d{9}$/.test(body.studentId)) return json_({ error: "invalid" });
    return json_({ status: findStatus_(body.studentId) });
  } catch (err) {
    console.error(err);
    return json_({ error: "internal" });
  }
}

/** "full" | "associate" | "none". 구분 값이 서로 다르거나 알 수 없는 값이면 추측하지 않고 "none" */
function findStatus_(studentId) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
  if (!sheet) throw new Error("탭을 찾을 수 없음: " + SHEET_NAME);

  var rows = sheet.getDataRange().getDisplayValues();
  var headers = rows[0].map(function (h) { return h.replace(/\s/g, ""); });
  var idCol = headers.indexOf(ID_HEADER);
  var statusCol = headers.indexOf(STATUS_HEADER);
  if (idCol < 0 || statusCol < 0) throw new Error("학번 또는 정회원 여부 열을 찾을 수 없음");

  var found = null;
  for (var i = 1; i < rows.length; i++) {
    if (rows[i][idCol].trim() !== studentId) continue;
    var status = STATUSES[rows[i][statusCol].trim()];
    if (!status || (found && found !== status)) return "none";
    found = status;
  }
  return found || "none";
}

function json_(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}
