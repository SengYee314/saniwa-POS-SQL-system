const MEMBER_TOKEN = "member";

export const normalizePhone = (phone) => {
  if (!phone) return "";
  return String(phone).replace(/\D/g, "");
};

const valueMatchesMember = (value) => {
  if (value === null || value === undefined) return false;
  if (typeof value === "boolean") return value;
  if (typeof value === "number") return value === 1;
  return String(value).trim().toLowerCase() === MEMBER_TOKEN;
};

const scalarContainsMemberToken = (value) => {
  if (value === null || value === undefined) return false;
  return String(value).trim().toLowerCase() === MEMBER_TOKEN;
};

const objectContainsMemberFlag = (input, depth = 0) => {
  if (!input || depth > 4) return false;

  if (Array.isArray(input)) {
    return input.some((item) => objectContainsMemberFlag(item, depth + 1));
  }

  if (typeof input !== "object") {
    return scalarContainsMemberToken(input);
  }

  return Object.entries(input).some(([key, value]) => {
    const normalizedKey = key.toLowerCase();
    if (
      ["group", "customergroup", "customer_group", "member", "ismember", "udf_member"].includes(normalizedKey) &&
      valueMatchesMember(value)
    ) {
      return true;
    }

    if (normalizedKey.includes("member") && valueMatchesMember(value)) {
      return true;
    }

    if (value && typeof value === "object") {
      return objectContainsMemberFlag(value, depth + 1);
    }

    return scalarContainsMemberToken(value);
  });
};

export const customerHasMemberFlag = (customer) => objectContainsMemberFlag(customer);

export const findMemberByPhone = (members, phone) => {
  const normalized = normalizePhone(phone);
  if (!normalized) return null;
  return members.find((member) => normalizePhone(member.phone) === normalized) || null;
};

export const getMembershipStatus = ({ customer, members }) => {
  const memberByPhone = findMemberByPhone(members, customer?.phone || customer?.phone1 || customer?.mobile);
  const hasMemberFlag = customerHasMemberFlag(customer);

  return {
    isMember: Boolean(memberByPhone || hasMemberFlag),
    source: memberByPhone ? "local-phone" : hasMemberFlag ? "sql-account-profile" : "none",
    localMember: memberByPhone
  };
};
