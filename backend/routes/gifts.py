from flask import Blueprint, request, jsonify, session
from models import db, User, ListMember, List, Group, GroupMember, Gift, Claim
from helpers import resolve_listmember, get_display_name

gifts_bp = Blueprint('gifts', __name__)

@gifts_bp.route('/api/lists/<token>/gifts', methods=['GET'])
def get_list_gifts(token):
    list_obj = List.query.filter_by(token=token).first()
    if not list_obj:
        return jsonify({"error": "list not found"}), 404

    member = resolve_listmember(list_obj.id)
    is_recipient = member and member.id == list_obj.recipient_listmember_id

    gifts = Gift.query.filter_by(list_id=list_obj.id).all()

    gift_list = []
    for g in gifts:
        gift_data = {
            "id": g.id, "name": g.name, "price": g.price,
            "link": g.link, "description": g.description, "image": g.image
        }

        if not is_recipient:
            claims = Claim.query.filter_by(gift_id=g.id).all()
            gift_data["claims"] = [
                {
                    "id": c.id,
                    "member_name": get_display_name(ListMember.query.get(c.listmember_id)),
                    "status": c.status
                }
                for c in claims
            ]

        gift_list.append(gift_data)

    return jsonify({"gifts": gift_list, "item_count": len(gift_list)}), 200


@gifts_bp.route('/api/lists/<token>/gifts', methods=['POST'])
def add_gift(token):
    data = request.get_json()
    list_obj = List.query.filter_by(token=token).first()

    if not list_obj:
        return jsonify({"error": "list not found"}), 404

    member = resolve_listmember(list_obj.id)
    if not member or member.id != list_obj.recipient_listmember_id:
        return jsonify({"error": "unauthorized to add gift"}), 401

    if not data or not data.get('name'):
        return jsonify({"error": "please enter a gift name"}), 400

    try:
        new_gift = Gift(
            list_id=list_obj.id,
            name=data['name'],
            price=data.get('price'),
            link=data.get('link'),
            description=data.get('description'),
            image=data.get('image')
        )
        db.session.add(new_gift)
        db.session.commit()
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": "could not add gift"}), 500

    return jsonify({"id": new_gift.id, "name": new_gift.name}), 201

@gifts_bp.route('/api/gifts/<gift_id>', methods=['DELETE'])
def delete_gift(gift_id):
    gift_obj = Gift.query.get(gift_id)
    if not gift_obj:
        return jsonify({"error": "gift not found"}), 404

    list_obj = List.query.get(gift_obj.list_id)
    member = resolve_listmember(list_obj.id)
    if not member or member.id != list_obj.recipient_listmember_id:
        return jsonify({"error", "unauthorized to delete gift"}), 401

    try:
        db.session.delete(gift_obj)
        db.session.commit()
    except Exception as e:
        db.session.rollback()
        return jsonify({"error", "could not delete gift"}), 500

    return jsonify({"message": "gift deleted"}), 200