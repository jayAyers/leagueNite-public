using System;
using System.Text.Json;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace LeagueNiteAPI.Migrations
{
    /// <inheritdoc />
    public partial class MakeEventCreatedByOptional : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "StatMetadata",
                table: "SportStatistics");

            migrationBuilder.DropColumn(
                name: "IsActive",
                table: "RefreshTokens");

            migrationBuilder.DropColumn(
                name: "ReasonRevoked",
                table: "RefreshTokens");

            migrationBuilder.DropColumn(
                name: "ReplacedByToken",
                table: "RefreshTokens");

            migrationBuilder.DropColumn(
                name: "RevokedAt",
                table: "RefreshTokens");

            migrationBuilder.DropColumn(
                name: "Rules",
                table: "GameTypes");

            migrationBuilder.DropColumn(
                name: "ScoringSystem",
                table: "GameTypes");

            migrationBuilder.DropColumn(
                name: "ScoreData",
                table: "GameScores");

            migrationBuilder.DropColumn(
                name: "GameMetadata",
                table: "Games");

            migrationBuilder.DropColumn(
                name: "GameRules",
                table: "Games");

            migrationBuilder.AddColumn<string>(
                name: "StatMetadataJson",
                table: "SportStatistics",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "RulesJson",
                table: "GameTypes",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "ScoringSystemJson",
                table: "GameTypes",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "ScoreDataJson",
                table: "GameScores",
                type: "text",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "GameMetadataJson",
                table: "Games",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "GameRulesJson",
                table: "Games",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "Role",
                table: "AspNetUsers",
                type: "integer",
                nullable: false,
                defaultValue: 0);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "StatMetadataJson",
                table: "SportStatistics");

            migrationBuilder.DropColumn(
                name: "RulesJson",
                table: "GameTypes");

            migrationBuilder.DropColumn(
                name: "ScoringSystemJson",
                table: "GameTypes");

            migrationBuilder.DropColumn(
                name: "ScoreDataJson",
                table: "GameScores");

            migrationBuilder.DropColumn(
                name: "GameMetadataJson",
                table: "Games");

            migrationBuilder.DropColumn(
                name: "GameRulesJson",
                table: "Games");

            migrationBuilder.DropColumn(
                name: "Role",
                table: "AspNetUsers");

            migrationBuilder.AddColumn<JsonDocument>(
                name: "StatMetadata",
                table: "SportStatistics",
                type: "jsonb",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "IsActive",
                table: "RefreshTokens",
                type: "boolean",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<string>(
                name: "ReasonRevoked",
                table: "RefreshTokens",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "ReplacedByToken",
                table: "RefreshTokens",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<DateTime>(
                name: "RevokedAt",
                table: "RefreshTokens",
                type: "timestamp with time zone",
                nullable: true);

            migrationBuilder.AddColumn<JsonDocument>(
                name: "Rules",
                table: "GameTypes",
                type: "jsonb",
                nullable: true);

            migrationBuilder.AddColumn<JsonDocument>(
                name: "ScoringSystem",
                table: "GameTypes",
                type: "jsonb",
                nullable: true);

            migrationBuilder.AddColumn<JsonDocument>(
                name: "ScoreData",
                table: "GameScores",
                type: "jsonb",
                nullable: false);

            migrationBuilder.AddColumn<JsonDocument>(
                name: "GameMetadata",
                table: "Games",
                type: "jsonb",
                nullable: true);

            migrationBuilder.AddColumn<JsonDocument>(
                name: "GameRules",
                table: "Games",
                type: "jsonb",
                nullable: true);
        }
    }
}
