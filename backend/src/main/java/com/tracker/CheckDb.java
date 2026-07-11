package com.tracker;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.ResultSet;
import java.sql.Statement;

public class CheckDb {
    public static void main(String[] args) {
        String url = "jdbc:postgresql://localhost:5432/dsa_tracker";
        String user = "postgres";
        String password = "postgres";

        System.out.println("==================================================");
        System.out.println("Checking Database: " + url);
        System.out.println("==================================================");

        try (Connection conn = DriverManager.getConnection(url, user, password)) {
            System.out.println("[SUCCESS] Connected to PostgreSQL successfully!");
            System.out.println();

            // 1. Check Users
            System.out.println("--- USERS TABLE (users) ---");
            try (Statement stmt = conn.createStatement();
                 ResultSet rs = stmt.executeQuery("SELECT id, name, email, created_at FROM users")) {
                int count = 0;
                while (rs.next()) {
                    count++;
                    System.out.printf("  User %d -> ID: %s | Name: %s | Email: %s | Created: %s%n",
                            count, rs.getString("id"), rs.getString("name"), rs.getString("email"), rs.getString("created_at"));
                }
                if (count == 0) {
                    System.out.println("  No users found in the database yet.");
                } else {
                    System.out.println("  Total users registered: " + count);
                }
            }

            System.out.println();

            // 2. Check User Progress
            System.out.println("--- USER PROGRESS TABLE (user_progress) ---");
            try (Statement stmt = conn.createStatement();
                 ResultSet rs = stmt.executeQuery("SELECT id, user_id, updated_at FROM user_progress")) {
                int count = 0;
                while (rs.next()) {
                    count++;
                    System.out.printf("  Progress %d -> Record ID: %d | User ID: %s | Last Updated: %s%n",
                            count, rs.getLong("id"), rs.getString("user_id"), rs.getString("updated_at"));
                }
                if (count == 0) {
                    System.out.println("  No progress tracker records found yet.");
                } else {
                    System.out.println("  Total progress trackers: " + count);
                }
            }

            System.out.println();

            // 3. Check Active Sessions
            System.out.println("--- USER SESSIONS TABLE (user_sessions) ---");
            try (Statement stmt = conn.createStatement();
                 ResultSet rs = stmt.executeQuery("SELECT count(*) FROM user_sessions")) {
                if (rs.next()) {
                    System.out.println("  Total active session tokens: " + rs.getInt(1));
                }
            }

        } catch (Exception e) {
            System.err.println("[ERROR] Failed to query database: " + e.getMessage());
            System.err.println("Please make sure PostgreSQL is running and the 'dsa_tracker' database exists.");
        }
        System.out.println("==================================================");
    }
}

