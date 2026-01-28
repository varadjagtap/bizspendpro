import 'dart:convert';
import 'package:http/http.dart' as http;

import 'storage.dart';

class ApiClient {
  /// PUBLIC base URL so Reports Screen & File Uploaders can access it
  /// For emulator:
  ///   Android Emulator  -> 10.0.2.2
  ///   iOS Simulator     -> localhost
  /// For physical device: Replace with LAN IP, e.g. 192.168.x.x
  static const String baseUrl = "http://10.0.2.2:8081/api";

  /// Build headers including Authorization token
  static Future<Map<String, String>> _headers({bool withAuth = true}) async {
    final headers = <String, String>{
      "Content-Type": "application/json",
    };

    if (withAuth) {
      final token = await Storage.getToken();
      if (token != null && token.isNotEmpty) {
        headers["Authorization"] = "Bearer $token";
      }
    }

    return headers;
  }

  // ------------------------ GET ------------------------

  static Future<dynamic> get(String path, {bool auth = true}) async {
    final uri = Uri.parse("$baseUrl/$path");
    final response =
    await http.get(uri, headers: await _headers(withAuth: auth));

    return _handleJsonResponse("GET", path, response);
  }

  // ------------------------ POST ------------------------

  static Future<dynamic> post(String path, Map<String, dynamic> body,
      {bool auth = true}) async {
    final uri = Uri.parse("$baseUrl/$path");
    final response = await http.post(
      uri,
      headers: await _headers(withAuth: auth),
      body: jsonEncode(body),
    );

    return _handleJsonResponse("POST", path, response);
  }

  // ------------------------ PUT ------------------------

  static Future<dynamic> put(String path, Map<String, dynamic> body,
      {bool auth = true}) async {
    final uri = Uri.parse("$baseUrl/$path");
    final response = await http.put(
      uri,
      headers: await _headers(withAuth: auth),
      body: jsonEncode(body),
    );

    return _handleJsonResponse("PUT", path, response);
  }

  // ------------------------ DELETE ------------------------

  static Future<dynamic> delete(String path, {bool auth = true}) async {
    final uri = Uri.parse("$baseUrl/$path");
    final response =
    await http.delete(uri, headers: await _headers(withAuth: auth));

    return _handleJsonResponse("DELETE", path, response);
  }

  // ------------------------ FILE DOWNLOAD (CSV / PDF / bytes) ------------------------

  static Future<List<int>> download(String path) async {
    final uri = Uri.parse("$baseUrl/$path");

    final response =
    await http.get(uri, headers: await _headers(withAuth: true));

    if (response.statusCode >= 200 && response.statusCode < 300) {
      return response.bodyBytes;
    } else {
      throw Exception("DOWNLOAD $path failed (${response.statusCode})");
    }
  }

  // ------------------------ JSON RESPONSE HANDLER ------------------------

  static dynamic _handleJsonResponse(
      String method, String path, http.Response response) {
    final code = response.statusCode;

    if (code >= 200 && code < 300) {
      if (response.body.isEmpty) return null;
      try {
        return jsonDecode(response.body);
      } catch (_) {
        return response.body;
      }
    }

    throw Exception("$method $path failed ($code) → ${response.body}");
  }
}
