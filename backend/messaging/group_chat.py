from flask import render_template, request, redirect, url_for, session
import mysql.connector
from backend.database.database_utils import (
    create_group_chat,
    get_group_by_id,
    add_member_to_group,
    remove_member_from_group,
    get_group_members,
    get_group_messages,
    save_group_message
)

class GroupChatPanel:
    def __init__(self, app):
        self.app = app
        self.register_routes()

    def register_routes(self):

        @self.app.route('/create_group', methods=['GET', 'POST'])
        def create_group():
            if 'username' not in session:
                return redirect(url_for('client_login'))

            username = session['username']

            if request.method == 'POST':
                group_name = request.form['group_name'].strip()
                group_id = create_group_chat(group_name, username)

                if group_id:
                    return redirect(url_for('create_group'))
                return "❌ Failed to create group."

            group_chats = []
            try:
                conn = mysql.connector.connect(
                    host="localhost",
                    user="root",
                    password="kush07sd",
                    database="skillswap_hub"
                )

                cursor = conn.cursor(dictionary=True)

                query = """
                    SELECT DISTINCT 
                        gc.id, 
                        gc.name, 
                        gc.admin_username
                    FROM group_chats gc
                    LEFT JOIN group_members gm 
                        ON gc.id = gm.group_id
                    WHERE gc.admin_username = %s 
                       OR gm.member_username = %s
                """

                cursor.execute(query, (username, username))
                group_chats = cursor.fetchall()

                cursor.close()
                conn.close()

            except Exception as e:
                print("❌ MySQL Error:", e)

            return render_template('Messaging/create_group.html', group_chats=group_chats)

        @self.app.route('/group/<int:group_id>')
        def view_group(group_id):
            if 'username' not in session:
                return redirect(url_for('client_login'))

            group = get_group_by_id(group_id)
            if not group:
                return "⚠️ Group not found"

            members = get_group_members(group_id)
            current_user = session['username']
            messages = get_group_messages(group_id)

            return render_template(
                'Messaging/group_view.html',
                group=group,
                members=members,
                messages=messages,
                current_user=current_user
            )

        @self.app.route('/group/<int:group_id>/chat', methods=['GET', 'POST'])
        def group_chat(group_id):
            if 'username' not in session:
                return redirect(url_for('client_login'))

            group = get_group_by_id(group_id)
            if not group:
                return "⚠️ Group not found"

            current_user = session['username']
            members = get_group_members(group_id)

            if request.method == 'POST':
                message = request.form['message'].strip()
                if message:
                    save_group_message(group_id, current_user, message)

            messages = get_group_messages(group_id)

            return render_template(
                'Messaging/group_chat.html',
                group=group,
                members=members,
                messages=messages
            )

        @self.app.route('/group/<int:group_id>/add_member', methods=['POST'])
        def add_group_member(group_id):
            if 'username' not in session:
                return redirect(url_for('client_login'))

            new_member = request.form.get('new_member_username')
            added_by = session['username']

            result = add_member_to_group(group_id, new_member, added_by)

            if result == "success":
                return redirect(url_for('view_group', group_id=group_id))
            return "❌ Error adding member."

        @self.app.route('/group/<int:group_id>/remove_member/<member_username>', methods=['POST'])
        def remove_group_member(group_id, member_username):
            if 'username' not in session:
                return redirect(url_for('client_login'))

            remove_member_from_group(group_id, member_username)
            return redirect(url_for('view_group', group_id=group_id))

        # ✅ FIXED: renamed function
        @self.app.route('/group/<int:group_id>/delete', methods=['POST'])
        def delete_group_chat(group_id):
            if 'username' not in session:
                return redirect(url_for('client_login'))

            current_user = session['username']
            group = get_group_by_id(group_id)

            if not group:
                return "⚠️ Group not found"

            if group['admin_username'] != current_user:
                return "⛔ Only admin can delete group."

            try:
                conn = mysql.connector.connect(
                    host="localhost",
                    user="root",
                    password="kush07sd",
                    database="skillswap_hub"
                )

                cursor = conn.cursor()

                cursor.execute("DELETE FROM group_members WHERE group_id = %s", (group_id,))
                cursor.execute("DELETE FROM group_chats WHERE id = %s", (group_id,))

                conn.commit()
                cursor.close()
                conn.close()

            except Exception as e:
                print("❌ Delete Error:", e)
                return "❌ Failed to delete group."

            return redirect(url_for('create_group'))