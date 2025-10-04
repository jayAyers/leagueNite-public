using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace LeagueNiteAPI.Migrations
{
    /// <inheritdoc />
    public partial class AddFriendshipsTable : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_EventGames_AspNetUsers_UserId",
                table: "EventGames");

            migrationBuilder.DropForeignKey(
                name: "FK_EventGames_Participants_ParticipantId",
                table: "EventGames");

            migrationBuilder.DropForeignKey(
                name: "FK_EventRegistrations_AspNetUsers_UserId",
                table: "EventRegistrations");

            migrationBuilder.DropForeignKey(
                name: "FK_EventRegistrations_Participants_ParticipantId",
                table: "EventRegistrations");

            migrationBuilder.DropForeignKey(
                name: "FK_Events_AspNetUsers_CreatedBy",
                table: "Events");

            migrationBuilder.DropForeignKey(
                name: "FK_Events_EventSeries_EventSeriesId",
                table: "Events");

            migrationBuilder.DropForeignKey(
                name: "FK_EventSeries_AspNetUsers_OrganizerId",
                table: "EventSeries");

            migrationBuilder.DropForeignKey(
                name: "FK_EventSeriesRegistrations_AspNetUsers_UserId",
                table: "EventSeriesRegistrations");

            migrationBuilder.DropForeignKey(
                name: "FK_EventSeriesRegistrations_Participants_ParticipantId",
                table: "EventSeriesRegistrations");

            migrationBuilder.DropForeignKey(
                name: "FK_SeriesTotals_AspNetUsers_UserId",
                table: "SeriesTotals");

            migrationBuilder.DropForeignKey(
                name: "FK_SeriesTotals_Participants_ParticipantId",
                table: "SeriesTotals");

            migrationBuilder.DropIndex(
                name: "IX_SeriesTotals_EventId",
                table: "SeriesTotals");

            migrationBuilder.DropIndex(
                name: "IX_Friendships_RequesterId",
                table: "Friendships");

            migrationBuilder.DropIndex(
                name: "IX_EventSeriesRegistrations_EventSeriesId",
                table: "EventSeriesRegistrations");

            migrationBuilder.DropIndex(
                name: "IX_EventSeriesOrganizers_EventSeriesId",
                table: "EventSeriesOrganizers");

            migrationBuilder.DropIndex(
                name: "IX_EventRounds_EventId",
                table: "EventRounds");

            migrationBuilder.DropIndex(
                name: "IX_EventRegistrations_EventId",
                table: "EventRegistrations");

            migrationBuilder.DropIndex(
                name: "IX_EventGames_EventId",
                table: "EventGames");

            migrationBuilder.DropIndex(
                name: "IX_Articles_FeedId",
                table: "Articles");

            migrationBuilder.CreateIndex(
                name: "IX_UserFeedPreferences_IsEnabled",
                table: "UserFeedPreferences",
                column: "IsEnabled");

            migrationBuilder.CreateIndex(
                name: "IX_UserFeedPreferences_UserId_FeedId",
                table: "UserFeedPreferences",
                columns: new[] { "UserId", "FeedId" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_UserArticleInteractions_InteractionDate",
                table: "UserArticleInteractions",
                column: "InteractionDate");

            migrationBuilder.CreateIndex(
                name: "IX_UserArticleInteractions_InteractionType",
                table: "UserArticleInteractions",
                column: "InteractionType");

            migrationBuilder.CreateIndex(
                name: "IX_UsbcProfiles_UsbcId",
                table: "UsbcProfiles",
                column: "UsbcId",
                unique: true,
                filter: "\"UsbcId\" IS NOT NULL");

            migrationBuilder.CreateIndex(
                name: "IX_SeriesTotals_EventId_RoundId_ParticipantId",
                table: "SeriesTotals",
                columns: new[] { "EventId", "RoundId", "ParticipantId" },
                unique: true,
                filter: "\"ParticipantId\" IS NOT NULL");

            migrationBuilder.CreateIndex(
                name: "IX_SeriesTotals_EventId_RoundId_UserId",
                table: "SeriesTotals",
                columns: new[] { "EventId", "RoundId", "UserId" },
                unique: true,
                filter: "\"UserId\" IS NOT NULL");

            migrationBuilder.CreateIndex(
                name: "IX_Participants_ParticipantAssociationType_ParticipantAssociat~",
                table: "Participants",
                columns: new[] { "ParticipantAssociationType", "ParticipantAssociationId" },
                unique: true,
                filter: "\"ParticipantAssociationId\" IS NOT NULL");

            migrationBuilder.CreateIndex(
                name: "IX_Friendships_RequesterId_AddresseeId",
                table: "Friendships",
                columns: new[] { "RequesterId", "AddresseeId" },
                unique: true);

            migrationBuilder.AddCheckConstraint(
                name: "CK_Friendship_DifferentUsers",
                table: "Friendships",
                sql: "\"RequesterId\" != \"AddresseeId\"");

            migrationBuilder.CreateIndex(
                name: "IX_Feeds_Category",
                table: "Feeds",
                column: "Category");

            migrationBuilder.CreateIndex(
                name: "IX_Feeds_IsActive",
                table: "Feeds",
                column: "IsActive");

            migrationBuilder.CreateIndex(
                name: "IX_Feeds_IsApproved",
                table: "Feeds",
                column: "IsApproved");

            migrationBuilder.CreateIndex(
                name: "IX_Feeds_RssUrl",
                table: "Feeds",
                column: "RssUrl",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_EventSeriesRegistrations_EventSeriesId_ParticipantId",
                table: "EventSeriesRegistrations",
                columns: new[] { "EventSeriesId", "ParticipantId" },
                unique: true,
                filter: "\"ParticipantId\" IS NOT NULL");

            migrationBuilder.CreateIndex(
                name: "IX_EventSeriesRegistrations_EventSeriesId_UserId",
                table: "EventSeriesRegistrations",
                columns: new[] { "EventSeriesId", "UserId" },
                unique: true,
                filter: "\"UserId\" IS NOT NULL");

            migrationBuilder.CreateIndex(
                name: "IX_EventSeriesOrganizers_EventSeriesId_UserId",
                table: "EventSeriesOrganizers",
                columns: new[] { "EventSeriesId", "UserId" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_EventRounds_EventId_RoundNumber",
                table: "EventRounds",
                columns: new[] { "EventId", "RoundNumber" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_EventRegistrations_EventId_ParticipantId",
                table: "EventRegistrations",
                columns: new[] { "EventId", "ParticipantId" },
                unique: true,
                filter: "\"ParticipantId\" IS NOT NULL");

            migrationBuilder.CreateIndex(
                name: "IX_EventRegistrations_EventId_UserId",
                table: "EventRegistrations",
                columns: new[] { "EventId", "UserId" },
                unique: true,
                filter: "\"UserId\" IS NOT NULL");

            migrationBuilder.CreateIndex(
                name: "IX_EventGames_EventId_RoundId_ParticipantId_GameNumber",
                table: "EventGames",
                columns: new[] { "EventId", "RoundId", "ParticipantId", "GameNumber" },
                unique: true,
                filter: "\"ParticipantId\" IS NOT NULL");

            migrationBuilder.CreateIndex(
                name: "IX_EventGames_EventId_RoundId_UserId_GameNumber",
                table: "EventGames",
                columns: new[] { "EventId", "RoundId", "UserId", "GameNumber" },
                unique: true,
                filter: "\"UserId\" IS NOT NULL");

            migrationBuilder.CreateIndex(
                name: "IX_Articles_FeedId_PublishDate",
                table: "Articles",
                columns: new[] { "FeedId", "PublishDate" });

            migrationBuilder.CreateIndex(
                name: "IX_Articles_FetchedDate",
                table: "Articles",
                column: "FetchedDate");

            migrationBuilder.CreateIndex(
                name: "IX_Articles_Guid",
                table: "Articles",
                column: "Guid",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Articles_PublishDate",
                table: "Articles",
                column: "PublishDate");

            migrationBuilder.AddForeignKey(
                name: "FK_EventGames_AspNetUsers_UserId",
                table: "EventGames",
                column: "UserId",
                principalTable: "AspNetUsers",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_EventGames_Participants_ParticipantId",
                table: "EventGames",
                column: "ParticipantId",
                principalTable: "Participants",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_EventRegistrations_AspNetUsers_UserId",
                table: "EventRegistrations",
                column: "UserId",
                principalTable: "AspNetUsers",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_EventRegistrations_Participants_ParticipantId",
                table: "EventRegistrations",
                column: "ParticipantId",
                principalTable: "Participants",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_Events_AspNetUsers_CreatedBy",
                table: "Events",
                column: "CreatedBy",
                principalTable: "AspNetUsers",
                principalColumn: "Id",
                onDelete: ReferentialAction.SetNull);

            migrationBuilder.AddForeignKey(
                name: "FK_Events_EventSeries_EventSeriesId",
                table: "Events",
                column: "EventSeriesId",
                principalTable: "EventSeries",
                principalColumn: "Id",
                onDelete: ReferentialAction.SetNull);

            migrationBuilder.AddForeignKey(
                name: "FK_EventSeries_AspNetUsers_OrganizerId",
                table: "EventSeries",
                column: "OrganizerId",
                principalTable: "AspNetUsers",
                principalColumn: "Id",
                onDelete: ReferentialAction.SetNull);

            migrationBuilder.AddForeignKey(
                name: "FK_EventSeriesRegistrations_AspNetUsers_UserId",
                table: "EventSeriesRegistrations",
                column: "UserId",
                principalTable: "AspNetUsers",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_EventSeriesRegistrations_Participants_ParticipantId",
                table: "EventSeriesRegistrations",
                column: "ParticipantId",
                principalTable: "Participants",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_SeriesTotals_AspNetUsers_UserId",
                table: "SeriesTotals",
                column: "UserId",
                principalTable: "AspNetUsers",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_SeriesTotals_Participants_ParticipantId",
                table: "SeriesTotals",
                column: "ParticipantId",
                principalTable: "Participants",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_EventGames_AspNetUsers_UserId",
                table: "EventGames");

            migrationBuilder.DropForeignKey(
                name: "FK_EventGames_Participants_ParticipantId",
                table: "EventGames");

            migrationBuilder.DropForeignKey(
                name: "FK_EventRegistrations_AspNetUsers_UserId",
                table: "EventRegistrations");

            migrationBuilder.DropForeignKey(
                name: "FK_EventRegistrations_Participants_ParticipantId",
                table: "EventRegistrations");

            migrationBuilder.DropForeignKey(
                name: "FK_Events_AspNetUsers_CreatedBy",
                table: "Events");

            migrationBuilder.DropForeignKey(
                name: "FK_Events_EventSeries_EventSeriesId",
                table: "Events");

            migrationBuilder.DropForeignKey(
                name: "FK_EventSeries_AspNetUsers_OrganizerId",
                table: "EventSeries");

            migrationBuilder.DropForeignKey(
                name: "FK_EventSeriesRegistrations_AspNetUsers_UserId",
                table: "EventSeriesRegistrations");

            migrationBuilder.DropForeignKey(
                name: "FK_EventSeriesRegistrations_Participants_ParticipantId",
                table: "EventSeriesRegistrations");

            migrationBuilder.DropForeignKey(
                name: "FK_SeriesTotals_AspNetUsers_UserId",
                table: "SeriesTotals");

            migrationBuilder.DropForeignKey(
                name: "FK_SeriesTotals_Participants_ParticipantId",
                table: "SeriesTotals");

            migrationBuilder.DropIndex(
                name: "IX_UserFeedPreferences_IsEnabled",
                table: "UserFeedPreferences");

            migrationBuilder.DropIndex(
                name: "IX_UserFeedPreferences_UserId_FeedId",
                table: "UserFeedPreferences");

            migrationBuilder.DropIndex(
                name: "IX_UserArticleInteractions_InteractionDate",
                table: "UserArticleInteractions");

            migrationBuilder.DropIndex(
                name: "IX_UserArticleInteractions_InteractionType",
                table: "UserArticleInteractions");

            migrationBuilder.DropIndex(
                name: "IX_UsbcProfiles_UsbcId",
                table: "UsbcProfiles");

            migrationBuilder.DropIndex(
                name: "IX_SeriesTotals_EventId_RoundId_ParticipantId",
                table: "SeriesTotals");

            migrationBuilder.DropIndex(
                name: "IX_SeriesTotals_EventId_RoundId_UserId",
                table: "SeriesTotals");

            migrationBuilder.DropIndex(
                name: "IX_Participants_ParticipantAssociationType_ParticipantAssociat~",
                table: "Participants");

            migrationBuilder.DropIndex(
                name: "IX_Friendships_RequesterId_AddresseeId",
                table: "Friendships");

            migrationBuilder.DropCheckConstraint(
                name: "CK_Friendship_DifferentUsers",
                table: "Friendships");

            migrationBuilder.DropIndex(
                name: "IX_Feeds_Category",
                table: "Feeds");

            migrationBuilder.DropIndex(
                name: "IX_Feeds_IsActive",
                table: "Feeds");

            migrationBuilder.DropIndex(
                name: "IX_Feeds_IsApproved",
                table: "Feeds");

            migrationBuilder.DropIndex(
                name: "IX_Feeds_RssUrl",
                table: "Feeds");

            migrationBuilder.DropIndex(
                name: "IX_EventSeriesRegistrations_EventSeriesId_ParticipantId",
                table: "EventSeriesRegistrations");

            migrationBuilder.DropIndex(
                name: "IX_EventSeriesRegistrations_EventSeriesId_UserId",
                table: "EventSeriesRegistrations");

            migrationBuilder.DropIndex(
                name: "IX_EventSeriesOrganizers_EventSeriesId_UserId",
                table: "EventSeriesOrganizers");

            migrationBuilder.DropIndex(
                name: "IX_EventRounds_EventId_RoundNumber",
                table: "EventRounds");

            migrationBuilder.DropIndex(
                name: "IX_EventRegistrations_EventId_ParticipantId",
                table: "EventRegistrations");

            migrationBuilder.DropIndex(
                name: "IX_EventRegistrations_EventId_UserId",
                table: "EventRegistrations");

            migrationBuilder.DropIndex(
                name: "IX_EventGames_EventId_RoundId_ParticipantId_GameNumber",
                table: "EventGames");

            migrationBuilder.DropIndex(
                name: "IX_EventGames_EventId_RoundId_UserId_GameNumber",
                table: "EventGames");

            migrationBuilder.DropIndex(
                name: "IX_Articles_FeedId_PublishDate",
                table: "Articles");

            migrationBuilder.DropIndex(
                name: "IX_Articles_FetchedDate",
                table: "Articles");

            migrationBuilder.DropIndex(
                name: "IX_Articles_Guid",
                table: "Articles");

            migrationBuilder.DropIndex(
                name: "IX_Articles_PublishDate",
                table: "Articles");

            migrationBuilder.CreateIndex(
                name: "IX_SeriesTotals_EventId",
                table: "SeriesTotals",
                column: "EventId");

            migrationBuilder.CreateIndex(
                name: "IX_Friendships_RequesterId",
                table: "Friendships",
                column: "RequesterId");

            migrationBuilder.CreateIndex(
                name: "IX_EventSeriesRegistrations_EventSeriesId",
                table: "EventSeriesRegistrations",
                column: "EventSeriesId");

            migrationBuilder.CreateIndex(
                name: "IX_EventSeriesOrganizers_EventSeriesId",
                table: "EventSeriesOrganizers",
                column: "EventSeriesId");

            migrationBuilder.CreateIndex(
                name: "IX_EventRounds_EventId",
                table: "EventRounds",
                column: "EventId");

            migrationBuilder.CreateIndex(
                name: "IX_EventRegistrations_EventId",
                table: "EventRegistrations",
                column: "EventId");

            migrationBuilder.CreateIndex(
                name: "IX_EventGames_EventId",
                table: "EventGames",
                column: "EventId");

            migrationBuilder.CreateIndex(
                name: "IX_Articles_FeedId",
                table: "Articles",
                column: "FeedId");

            migrationBuilder.AddForeignKey(
                name: "FK_EventGames_AspNetUsers_UserId",
                table: "EventGames",
                column: "UserId",
                principalTable: "AspNetUsers",
                principalColumn: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_EventGames_Participants_ParticipantId",
                table: "EventGames",
                column: "ParticipantId",
                principalTable: "Participants",
                principalColumn: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_EventRegistrations_AspNetUsers_UserId",
                table: "EventRegistrations",
                column: "UserId",
                principalTable: "AspNetUsers",
                principalColumn: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_EventRegistrations_Participants_ParticipantId",
                table: "EventRegistrations",
                column: "ParticipantId",
                principalTable: "Participants",
                principalColumn: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_Events_AspNetUsers_CreatedBy",
                table: "Events",
                column: "CreatedBy",
                principalTable: "AspNetUsers",
                principalColumn: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_Events_EventSeries_EventSeriesId",
                table: "Events",
                column: "EventSeriesId",
                principalTable: "EventSeries",
                principalColumn: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_EventSeries_AspNetUsers_OrganizerId",
                table: "EventSeries",
                column: "OrganizerId",
                principalTable: "AspNetUsers",
                principalColumn: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_EventSeriesRegistrations_AspNetUsers_UserId",
                table: "EventSeriesRegistrations",
                column: "UserId",
                principalTable: "AspNetUsers",
                principalColumn: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_EventSeriesRegistrations_Participants_ParticipantId",
                table: "EventSeriesRegistrations",
                column: "ParticipantId",
                principalTable: "Participants",
                principalColumn: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_SeriesTotals_AspNetUsers_UserId",
                table: "SeriesTotals",
                column: "UserId",
                principalTable: "AspNetUsers",
                principalColumn: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_SeriesTotals_Participants_ParticipantId",
                table: "SeriesTotals",
                column: "ParticipantId",
                principalTable: "Participants",
                principalColumn: "Id");
        }
    }
}
